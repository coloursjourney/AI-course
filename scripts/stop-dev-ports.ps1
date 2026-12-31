# Free the fixed development ports (8080: backend, 5173: frontend, 5433: database).
# Messages are in English because Windows PowerShell 5.1 misreads UTF-8 without BOM.
foreach ($port in 8080, 5173, 5433) {
    $owners = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($id in $owners) {
        $process = Get-Process -Id $id -ErrorAction SilentlyContinue
        if (-not $process) { continue }

        if ($process.ProcessName -like 'com.docker*' -or $process.ProcessName -eq 'wslrelay') {
            # Never kill Docker itself. Stop only another project's container that holds the port.
            docker ps --filter "publish=$port" --format '{{.Names}}' |
                Where-Object { $_ -ne 'taskboard-db-1' } |
                ForEach-Object { Write-Output "port ${port}: stopping container $_"; docker stop $_ }
            continue
        }

        Write-Output "port ${port}: stopping $($process.ProcessName) (pid $id)"
        Stop-Process -Id $id -Force
    }
}
