if(![System.IO.File]::Exists('.npmrc')){
    Write-Host 'For the artifactory authorization please provide the following:'

    $Email = Read-Host -Prompt 'Trimble email'

    $ApiKey = Read-Host -Prompt 'Artifactory api key'
    $Bytes = [System.Text.Encoding]::Unicode.GetBytes($ApiKey)
    $ApiKeyBase64 =[Convert]::ToBase64String($Bytes)

    Copy-Item ".\\scripts\auth\template_npmrc.txt" .npmrc

    (Get-Content .npmrc).replace('<BASE64_PASSWORD>', $ApiKeyBase64)| Set-Content .npmrc
    (Get-Content .npmrc).replace('<USERNAME>', $Email) | Set-Content .npmrc
}