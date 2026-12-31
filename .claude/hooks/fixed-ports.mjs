// 開発サーバーを別のポートで起動するコマンドを止める（PreToolUse フック）
let input = ''
process.stdin.on('data', (chunk) => (input += chunk))
process.stdin.on('end', () => {
  const command = JSON.parse(input).tool_input?.command ?? ''
  const startsServer = /\b(npm(\.cmd)?\s+run\s+(dev|preview)|npx\s+vite|gradlew(\.bat)?\b.*\bbootRun|java\b.*\s-jar\b)/i
  const changesPort = /(--port\b|--server\.port|-Dserver\.port|\bSERVER_PORT\s*=)/i
  if (startsServer.test(command) && changesPort.test(command)) {
    console.error(
      'ポートは固定です（バックエンド 8080、フロントエンド 5173）。ポートを指定せずに起動してください。' +
        '使用中なら scripts/stop-dev-ports.ps1 で空けてください。',
    )
    process.exit(2) // 2 はコマンドの実行を止める
  }
})
