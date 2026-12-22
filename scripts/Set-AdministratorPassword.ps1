[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-z0-9]{20}$')][string]$ProjectRef,
    [Parameter(Mandatory)][guid]$UserId
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$origin = 'http://localhost:3000'
$supabaseUrl = "https://$ProjectRef.supabase.co"

function Invoke-LinkedCli {
    param([string[]]$CliArgs)
    $stderr = [IO.Path]::GetTempFileName()
    $previousPreference = $ErrorActionPreference
    try {
        # Windows PowerShell emits an error record even for an informational native stderr line.
        # Keep it separate from JSON and use the native exit code to detect command failure.
        $ErrorActionPreference = 'Continue'
        $result = & npx.cmd --yes supabase @CliArgs --workdir $root --output-format json 2>$stderr
        $exitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $previousPreference
        Remove-Item -LiteralPath $stderr -ErrorAction SilentlyContinue
    }
    if ($exitCode -ne 0 -or !$result) { throw 'Supabase CLI failed. Verify the project link and operator permissions.' }
    try {
        return (($result -join [Environment]::NewLine) | ConvertFrom-Json -ErrorAction Stop)
    }
    catch {
        throw 'Supabase CLI did not return valid JSON. Verify that the CLI is up to date and try again.'
    }
}

function Read-Password {
    param([string]$Prompt)
    $secret = Read-Host $Prompt -AsSecureString
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
        $secret.Dispose()
    }
}

function Invoke-AppCheck {
    param([string]$Path, [string]$Method, [int]$Expected, [hashtable]$Body)
    $parameters = @{
        Uri = "$origin$Path"
        Method = $Method
        Headers = @{ Origin = $origin }
        WebSession = $session
        UseBasicParsing = $true
        MaximumRedirection = 0
        TimeoutSec = 15
    }
    if ($null -ne $Body) {
        $parameters.ContentType = 'application/json'
        $parameters.Body = $Body | ConvertTo-Json -Compress
    }
    $response = $null
    try {
        $response = Invoke-WebRequest @parameters
        $status = [int]$response.StatusCode
    }
    catch {
        if (!$_.Exception.Response) { throw "Application request failed for $Path." }
        $status = [int]$_.Exception.Response.StatusCode
    }
    if ($status -ne $Expected) { throw "Unexpected HTTP status $status for $Path (expected $Expected)." }
    return $response
}

$linkedRef = [IO.File]::ReadAllText((Join-Path $root 'supabase/.temp/project-ref')).Trim()
$appEnv = [IO.File]::ReadAllText((Join-Path $root '.env'))
$expectedUrl = [regex]::Escape($supabaseUrl)
if ($linkedRef -ne $ProjectRef -or $appEnv -notmatch "(?m)^NUXT_PUBLIC_SUPABASE_URL=$expectedUrl/?[\x20\t]*\r?$") {
    throw 'The Supabase CLI link and local application URL must match the specified project.'
}
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
[void](Invoke-AppCheck -Path '/api/v1/auth/session' -Method Get -Expected 401)

$account = Invoke-LinkedCli -CliArgs @('db', 'query', '--remote', '--read-only',
    "select u.email, u.email_confirmed_at is not null as email_confirmed, u.last_sign_in_at is not null as signed_in, exists (select 1 from app_private.admin_users a where a.user_id=u.id) as is_admin from auth.users u where u.id='$UserId';")
if ($null -eq $account -or !$account.PSObject.Properties['rows']) {
    throw 'Supabase CLI returned an unexpected account lookup response.'
}
$accounts = @($account.rows)
if ($accounts.Count -ne 1) { throw 'The Auth account was not found in this project. Verify the user UUID.' }
$user = $accounts[0]
if (!$user.email) { throw 'The Auth account has no email address.' }
if ($user.is_admin -ne $true) { throw 'The Auth account does not have an administrator role in this project.' }
if ($user.email_confirmed -or $user.signed_in) {
    throw 'This account has already been activated or used. To change its password, use password recovery.'
}
$email = $user.email
Write-Host "Verified administrator entry for $email in project $ProjectRef."
$confirmation = Read-Host 'Verify the recipient identity and control of this email independently. Type the verified email to continue'
if ($confirmation -ine $email) { throw 'Email ownership was not confirmed by the operator.' }

$password = $null
$repeat = $null
$key = $null
$keys = $null
$headers = $null
try {
    $password = Read-Password -Prompt 'New password (at least 12 characters)'
    $repeat = Read-Password -Prompt 'Repeat password'
    if ($password.Length -lt 12 -or $password.Length -gt 128 -or $password -cne $repeat) {
        throw 'Passwords must match and contain 12 to 128 characters.'
    }
    $keys = Invoke-LinkedCli -CliArgs @('projects', 'api-keys', '--remote', '--reveal')
    $key = $keys.keys | ForEach-Object { $_.api_key; $_.apiKey; $_.key } |
        Where-Object { $_ -match '^sb_secret_[A-Za-z0-9_-]+$' } | Select-Object -First 1
    if (!$key) { throw 'The linked CLI account cannot retrieve a Supabase secret key.' }
    $headers = @{ apikey = $key; Authorization = "Bearer $key" }
    $body = @{ password = $password; email_confirm = $true } | ConvertTo-Json -Compress
    try {
        [void](Invoke-RestMethod -Method Put -Uri "$supabaseUrl/auth/v1/admin/users/$UserId" -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 15)
    }
    catch {
        if (!$_.Exception.Response) { throw 'Admin Auth request failed. Verify the account state before retrying.' }
        throw "Supabase rejected the password update (HTTP $([int]$_.Exception.Response.StatusCode))."
    }
    finally { $body = $null }
    Write-Host 'Password set and email confirmed by the operator.'

    $login = Invoke-AppCheck -Path '/api/v1/auth/login' -Method Post -Expected 200 -Body @{ email = $email; password = $password }
    try {
        if (($login.Headers['Set-Cookie'] -join ' ') -notmatch 'HttpOnly' -or $login.Headers['Cache-Control'] -notmatch 'no-store') {
            throw 'The login response did not use an HttpOnly cookie and no-store.'
        }
        [void](Invoke-AppCheck -Path '/api/v1/auth/session' -Method Get -Expected 200)
        [void](Invoke-AppCheck -Path '/api/v1/admin/overview' -Method Get -Expected 200)
    }
    finally { [void](Invoke-AppCheck -Path '/api/v1/auth/logout' -Method Post -Expected 204) }
    [void](Invoke-AppCheck -Path '/api/v1/auth/session' -Method Get -Expected 401)
    [void](Invoke-AppCheck -Path '/api/v1/admin/overview' -Method Get -Expected 401)
    Write-Host 'Verified login, session, administrator authorization, logout, and access denial after logout.'
}
finally {
    $password = $null
    $repeat = $null
    $keys = $null
    $key = $null
    $headers = $null
}
