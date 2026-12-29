# アプリ用のデータベースを作り、パスワードを環境変数に登録する（1回だけ実行する）
$ErrorActionPreference = 'Stop'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$env:PGCLIENTENCODING = 'UTF8'

Write-Host '最初に postgres（管理者）のパスワードを入力します。'
Write-Host '次に、アプリ用の利用者 taskboard の新しいパスワードを2回入力します。'
& $psql -h localhost -U postgres -d postgres -v ON_ERROR_STOP=1 -f "$PSScriptRoot\setup-db.sql"
if ($LASTEXITCODE -ne 0) { throw 'データベースを作れませんでした。' }

$secure = Read-Host 'taskboard のパスワードをもう一度入力してください（環境変数に登録します）' -AsSecureString
$plain = (New-Object System.Net.NetworkCredential('', $secure)).Password
[Environment]::SetEnvironmentVariable('SPRING_DATASOURCE_PASSWORD', $plain, 'User')
Write-Host '完了しました。Cursor を再起動してください。'
