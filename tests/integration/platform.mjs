import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import postgres from 'postgres'
import { chromium } from 'playwright'

const base = process.env.NUXT_APP_ORIGIN
const supabaseUrl = process.env.NUXT_PUBLIC_SUPABASE_URL
const databaseUrl = process.env.LOCAL_TEST_DATABASE_URL
const publicKey = process.env.NUXT_PUBLIC_SUPABASE_KEY
const serviceKey = process.env.LOCAL_TEST_SUPABASE_ADMIN_KEY
for (const [value, port] of [[base, '55330'], [supabaseUrl, '58321'], [databaseUrl, '58322']]) {
  const url = new URL(value)
  assert.equal(url.hostname, '127.0.0.1', 'Tests require the isolated local stack')
  assert.equal(url.port, port)
}

const suffix = randomUUID().slice(0, 8)
const administrator = `admin-${suffix}@example.org`
const visitor = `visitor-${suffix}@example.org`
const password = randomBytes(30).toString('base64url')
const operator = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
const anonymous = createClient(supabaseUrl, publicKey, { auth: { persistSession: false, autoRefreshToken: false } })
const database = postgres(databaseUrl, { max: 3 })

function cookieClient() {
  const jar = new Map()
  return async (path, method = 'GET', body, expected = 200, origin = base) => {
    const headers = { origin }
    if (body && !(body instanceof FormData)) headers['content-type'] = 'application/json'
    if (jar.size) headers.cookie = [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
    const response = await fetch(base + path, {
      method, headers, redirect: 'manual', signal: AbortSignal.timeout(12000),
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    })
    for (const value of response.headers.getSetCookie()) {
      assert.match(value, /HttpOnly/i)
      const [pair] = value.split(';')
      const idx = pair.indexOf('=')
      if (/max-age=0/i.test(value) || !pair.slice(idx + 1)) jar.delete(pair.slice(0, idx))
      else jar.set(pair.slice(0, idx), pair.slice(idx + 1))
      assert.match(response.headers.get('cache-control'), /no-store/)
    }
    if (expected !== undefined && response.status !== expected) {
      const detail = await response.json().catch(() => ({}))
      assert.equal(response.status, expected, `${method} ${path}: ${detail.statusMessage ?? ''} ${detail.data?.fields?.join(', ') ?? ''}`)
    }
    return response
  }
}

const admin = cookieClient()
const anon = cookieClient()
const adminApi = '/api/v1/admin'
const loginUrl = '/api/v1/auth/login'
const privacyNoticeVersion = process.env.NUXT_PUBLIC_PRIVACY_NOTICE_VERSION

test('isolated platform database, Auth, APIs and Storage', async (t) => {
  let administratorId
  let visitorId
  let originalProfile
  try {
    await t.test('Auth signup is closed and authorization rejects anonymous and regular accounts', async () => {
      const signup = await anonymous.auth.signUp({ email: visitor, password })
      assert.ok(signup.error)
      const a = await operator.auth.admin.createUser({ email: administrator, password, email_confirm: true })
      assert.ok(a.data.user, a.error?.name)
      administratorId = a.data.user.id
      const v = await operator.auth.admin.createUser({ email: visitor, password, email_confirm: true })
      assert.ok(v.data.user, v.error?.name)
      visitorId = v.data.user.id
      await database`insert into app_private.admin_users(user_id) values (${administratorId})`
      assert.match((await anon('/admin', 'GET', undefined, 302)).headers.get('location'), /login/)
      await anon(`${adminApi}/overview`, 'GET', undefined, 401)
      await anon(loginUrl, 'POST', { email: visitor, password }, 403)
      const regular = await anonymous.auth.signInWithPassword({ email: visitor, password })
      assert.ok(regular.data.user, regular.error?.name)
      const denied = await anonymous.schema('api').rpc('admin_overview')
      assert.equal(denied.error?.code, '42501')
      assert.ok((await anonymous.schema('app_private').from('contact_messages').select()).error)
      const unauthorizedUpload = await anonymous.storage.from('teacher-media')
        .upload(`portraits/${randomUUID()}.png`, new Uint8Array([1, 2, 3]), { contentType: 'image/png' })
      assert.ok(unauthorizedUpload.error)
      await anon(loginUrl, 'POST', { email: administrator, password }, 403, 'https://untrusted.example')
      await admin(loginUrl, 'POST', { email: administrator, password })
      await admin('/api/v1/auth/session')
      await admin('/admin')
      originalProfile = await (await admin(`${adminApi}/teacher`)).json()
      const browser = await chromium.launch({ channel: 'chromium' })
      try {
        const page = await browser.newPage()
        page.setDefaultTimeout(12000)
        await page.goto(base + '/admin/login')
        const submit = page.getByRole('button', { name: 'Anmelden', exact: true })
        await expect(submit).toBeEnabled()
        await page.getByLabel('E-Mail-Adresse').fill(administrator)
        await page.getByLabel('Passwort', { exact: true }).fill(password)
        await submit.click()
        await page.waitForURL(base + '/admin')
        await page.getByRole('heading', { name: /Guten Tag/ }).waitFor()
        await page.getByRole('button', { name: 'Abmelden' }).click()
        await page.waitForURL(base + '/admin/login')
      }
      finally {
        await browser.close()
      }
    })

    let course
    let group
    let individual
    const courseInput = { slug: `course-${suffix}`, title: 'Isolated group course', level: 'A1', type: 'gruppe', shortDescription: 'Local fixture', price: 'EUR 30' }
    const groupInput = { name: 'Fixture group', status: 'offen', startsOn: '2090-01-02', endsOn: '2090-02-02',
      capacity: 1, sessions: [{ weekday: 1, start: '18:00', end: '19:30' }] }
    await t.test('drafts, relational rules, schedule CRUD, public catalog and dashboard aggregates', async () => {
      course = await (await admin(`${adminApi}/courses`, 'POST', courseInput)).json()
      await anon(`/api/v1/courses/${courseInput.slug}`, 'GET', undefined, 404)
      await admin(`${adminApi}/courses/${course.id}`, 'PUT', { ...courseInput, status: 'veroeffentlicht', expectedUpdatedAt: course.updated_at }, 422)
      await admin(`${adminApi}/courses/${course.id}/groups`, 'POST', { ...groupInput, sessions: [] }, 422)
      await admin(`${adminApi}/courses/${course.id}/groups`, 'POST', { ...groupInput, sessions: [
        ...groupInput.sessions, { weekday: 1, start: '19:00', end: '19:45' },
      ] }, 422)
      group = await (await admin(`${adminApi}/courses/${course.id}/groups`, 'POST', groupInput)).json()
      course = await (await admin(`${adminApi}/courses/${course.id}`, 'PUT', {
        ...courseInput, status: 'veroeffentlicht', expectedUpdatedAt: course.updated_at,
      })).json()
      const { course: visible } = await (await anon(`/api/v1/courses/${courseInput.slug}`)).json()
      assert.equal(visible.groups[0].id, group.id)
      assert.equal(visible.groups[0].sessions[0].start, '18:00')
      const schedule = await (await admin(`${adminApi}/schedule?week=2090-01-09&course=${course.id}`)).json()
      assert.ok(schedule.items.length)
      const overview = await (await admin(`${adminApi}/overview`)).json()
      assert.ok(overview.publishedCourses >= 1)
      individual = await (await admin(`${adminApi}/courses`, 'POST', {
        ...courseInput, slug: `individual-${suffix}`, type: 'einzel', status: 'veroeffentlicht',
      })).json()
      await admin(`${adminApi}/courses/${individual.id}/groups`, 'POST', groupInput, 422)
    })

    let first
    let second
    let confirmed
    await t.test('anonymous forms, duplicate handling, concurrent capacity and waitlist', async () => {
      const application = {
        courseSlug: course.slug, groupId: group.id, firstName: 'Local', lastName: 'Fixture',
        email: `a-${suffix}@example.org`, phone: '+43 123456789',
        privacyAccepted: true, privacyNoticeVersion, submissionKey: randomUUID(),
      }
      await anon('/api/v1/registration', 'POST', { ...application, privacyAccepted: false }, 422)
      await anon('/api/v1/registration', 'POST', { ...application, courseSlug: individual.slug }, 409)
      await anon('/api/v1/registration', 'POST', application, 202)
      await anon('/api/v1/registration', 'POST', application, 202)
      await anon('/api/v1/registration', 'POST', { ...application, email: `b-${suffix}@example.org`, submissionKey: randomUUID() }, 202)
      const requests = await (await admin(`${adminApi}/requests?group=${group.id}`)).json()
      assert.equal(requests.total, 2)
      first = requests.items[0]
      second = requests.items[1]
      assert.equal(first.offer_snapshot.group.name, group.name)
      const outcomes = await Promise.all([first, second].map(async (request) => {
        const response = await fetch(`${base}${adminApi}/requests/${request.id}`, {
          method: 'PATCH', headers: { 'origin': base, 'content-type': 'application/json',
            // Acquire independent authenticated sessions for each transaction.
            'cookie': await loginCookie() },
          body: JSON.stringify({ status: 'bestaetigt', expectedUpdatedAt: request.updated_at }),
        })
        return response.status
      }))
      assert.deepEqual(outcomes.sort(), [200, 409])
      const participants = await (await admin(`${adminApi}/groups/${group.id}/participants`)).json()
      assert.equal(participants.total, 1)
      confirmed = participants.items[0]
      await anon('/api/v1/registration', 'POST', { ...application, email: `waiting-${suffix}@example.org`, submissionKey: randomUUID() }, 202)
      const queue = await (await admin(`${adminApi}/groups/${group.id}/waitlist`)).json()
      assert.equal(queue.total, 1)
      assert.ok(queue.items[0].waitlisted_at)
      // Verify real update restores seat availability and keeps the canonical snapshot.
      const erased = await (await admin(`${adminApi}/requests/${confirmed.id}/anonymize`, 'POST', { expectedUpdatedAt: confirmed.updated_at })).json()
      assert.equal(erased.email, null)
      assert.equal(erased.status, 'abgesagt')
      assert.equal(erased.offer_snapshot.group.name, group.name)
      const freed = await (await anon(`/api/v1/courses/${course.slug}`)).json()
      assert.equal(freed.course.groups[0].confirmed, 0)
      await admin(`${adminApi}/courses/${course.id}/groups/${group.id}`, 'DELETE')
      const history = await (await admin(`${adminApi}/groups/${group.id}`)).json()
      assert.equal(history.status, 'archiviert')
      await anon(`/api/v1/courses/${course.slug}`, 'GET', undefined, 404)
    })

    await t.test('contacts, rate limiting, media, password recovery and permission revocation', async () => {
      const message = { name: 'Fixture sender', email: `contact-${suffix}@example.org`, message: 'Isolated test', submissionKey: randomUUID() }
      await anon('/api/v1/contact', 'POST', message, 202)
      await anon('/api/v1/contact', 'POST', message, 202)
      for (let attempt = 0; attempt < 3; attempt++) {
        await anon('/api/v1/contact', 'POST', message, 202)
      }
      await anon('/api/v1/contact', 'POST', message, 429)
      const matches = await (await admin(`${adminApi}/contacts?search=${encodeURIComponent(message.email)}`)).json()
      assert.equal(matches.total, 1)
      await admin(`${adminApi}/contacts/${matches.items[0].id}`, 'DELETE', undefined, 204)

      const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X7XcAAAAASUVORK5CYII=', 'base64')
      assert.equal(originalProfile.photo_path, null, 'Fresh isolated profile required for the media test')
      const invalidPayload = new FormData()
      invalidPayload.set('expectedUpdatedAt', originalProfile.updated_at)
      invalidPayload.set('photo', new File(['<svg/>'], 'wrong.png', { type: 'image/png' }))
      await admin(`${adminApi}/teacher/photo`, 'PUT', invalidPayload, 422)
      const payload = new FormData()
      payload.set('expectedUpdatedAt', originalProfile.updated_at)
      payload.set('photo', new File([image], 'portrait.png', { type: 'image/png' }))
      const uploaded = await (await admin(`${adminApi}/teacher/photo`, 'PUT', payload)).json()
      const publicProfile = await (await anon('/api/v1/teacher')).json()
      assert.ok((await fetch(publicProfile.photoUrl)).ok)
      await admin(`${adminApi}/teacher/photo`, 'DELETE', { expectedUpdatedAt: uploaded.profile.updated_at })
      assert.equal((await (await anon('/api/v1/teacher')).json()).photoUrl, null)
      assert.ok(!(await fetch(publicProfile.photoUrl)).ok)

      await anon('/api/v1/auth/forgot', 'POST', { email: administrator })
      const recovery = await operator.auth.admin.generateLink({ type: 'recovery', email: administrator })
      assert.ok(recovery.data.properties?.hashed_token, recovery.error?.name)
      const recovered = cookieClient()
      const callback = await recovered(`/admin/callback?type=recovery&token_hash=${encodeURIComponent(recovery.data.properties.hashed_token)}`, 'GET', undefined, 303)
      assert.equal(callback.headers.get('location'), '/admin/passwort')
      await recovered('/admin/passwort')
      const nextPassword = randomBytes(32).toString('base64url')
      await recovered('/api/v1/auth/reset', 'POST', { password: nextPassword })
      await recovered('/api/v1/auth/session', 'GET', undefined, 401)
      await anon(loginUrl, 'POST', { email: administrator, password }, 401)
      await admin(loginUrl, 'POST', { email: administrator, password: nextPassword })
      await database`delete from app_private.admin_users where user_id = ${administratorId}`
      await admin(`${adminApi}/overview`, 'GET', undefined, 403)
      await admin('/api/v1/auth/logout', 'POST', undefined, 204)
      await admin('/api/v1/auth/session', 'GET', undefined, 401)
    })
  }
  finally {
    await database.end()
    await Promise.all([administratorId, visitorId].filter(Boolean).map(userId => operator.auth.admin.deleteUser(userId)))
  }
})

async function loginCookie() {
  const response = await fetch(base + loginUrl, {
    method: 'POST', headers: { 'origin': base, 'content-type': 'application/json' },
    body: JSON.stringify({ email: administrator, password }),
  })
  assert.equal(response.status, 200)
  return response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ')
}
