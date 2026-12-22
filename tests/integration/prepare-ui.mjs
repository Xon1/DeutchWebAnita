import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { access, mkdir, writeFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import postgres from 'postgres'

const { NUXT_PUBLIC_SUPABASE_URL: supabaseUrl, LOCAL_TEST_DATABASE_URL: databaseUrl, LOCAL_TEST_SUPABASE_ADMIN_KEY: key } = process.env
assert.equal(supabaseUrl, 'http://127.0.0.1:58321')
const url = new URL(databaseUrl)
assert.equal(url.hostname, '127.0.0.1')
assert.equal(url.port, '58322')
const fixtureFile = new URL('../fixtures/courses.ts', import.meta.url)
await access(fixtureFile).catch(() => {
  throw new Error('Add a local tests/fixtures/courses.ts exporting demoCourses before preparing the UI tests.')
})
const { demoCourses } = await import(fixtureFile.href)
const sql = postgres(databaseUrl)
const email = 'ui-' + randomUUID() + '@example.org'
const password = randomBytes(30).toString('base64url')
const root = createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } })
try {
  const user = await root.auth.admin.createUser({ email, password, email_confirm: true })
  assert.ok(user.data.user, user.error?.name)
  await sql.begin(async (tx) => {
    await tx.unsafe('insert into app_private.admin_users (user_id) values ($1)', [user.data.user.id])
    for (const fixture of demoCourses) {
      const [course] = await tx.unsafe(
        'insert into app_private.courses (slug,title,level,type,status,short_description,description,duration_label,lessons_per_week,lesson_minutes,default_group_capacity,flex_note) values ($1,$2,$3,$4,\'entwurf\',$5,$6,$7,$8,$9,$10,$11) on conflict (slug) do nothing returning id',
        [fixture.slug, fixture.title, fixture.level, fixture.type, fixture.shortDescription, fixture.description,
          fixture.duration ?? null, fixture.lessonsPerWeek ?? null, fixture.lessonMinutes ?? null, fixture.maxParticipants ?? null, fixture.flexNote ?? null],
      )
      if (!course) continue
      for (const group of fixture.groups) {
        const [row] = await tx.unsafe('insert into app_private.course_groups (course_id,name,status,starts_on,capacity) values ($1,$2,\'offen\',$3,$4) returning id', [course.id, group.name, '2090' + group.startDate.slice(4), group.capacity])
        for (const session of group.sessions) {
          await tx.unsafe('insert into app_private.group_sessions (group_id,weekday,starts_at,ends_at) values ($1,$2,$3,$4)', [row.id, session.weekday, session.start, session.end ?? null])
        }
      }
      await tx.unsafe('update app_private.courses set status=\'veroeffentlicht\' where id=$1', [course.id])
    }
  })
  await mkdir('.verification/phase4', { recursive: true })
  await writeFile('.verification/phase4/ui.env', ['E2E_ADMIN_EMAIL=' + email, 'E2E_ADMIN_PASSWORD=' + password, ''].join('\n'), { mode: 0o600 })
}
finally {
  await sql.end()
}
