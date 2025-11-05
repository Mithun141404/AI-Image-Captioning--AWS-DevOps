Write-Host 'Installing AWS CLI...' -ForegroundColor Cyan
$awsInstaller = "$env:TEMP\AWSCLIV2.msi"
Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile $awsInstaller
Start-Process msiexec.exe -ArgumentList "/i $awsInstaller /quiet /norestart" -Wait
Write-Host 'AWS CLI installed!' -ForegroundColor Green

Write-Host 'Installing Terraform...' -ForegroundColor Cyan
$terraformZip = "$env:TEMP\terraform.zip"
Invoke-WebRequest -Uri 'https://releases.hashicorp.com/terraform/1.6.6/terraform_1.6.6_windows_amd64.zip' -OutFile $terraformZip
New-Item -ItemType Directory -Path 'C:\terraform' -Force | Out-Null
Expand-Archive -Path $terraformZip -DestinationPath 'C:\terraform' -Force
$env:Path += ';C:\terraform'
[Environment]::SetEnvironmentVariable('Path', $env:Path, 'Machine')
Write-Host 'Terraform installed!' -ForegroundColor Green
Write-Host 'Restart PowerShell, then run: aws configure' -ForegroundColor Yellow
