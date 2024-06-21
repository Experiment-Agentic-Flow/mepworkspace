# Prompt user for DevExtreme license key
$licenseKey = Read-Host -Prompt "Enter your DevExtreme license key" -AsSecureString

# Define the content of the TypeScript file
$content = "export const licenseKey = '$licenseKey';"

# Specify the path to the TypeScript file
$filePath = "devextreme-license.ts"

# Write the content to the file
Set-Content -Path $filePath -Value $content

Write-Host "File 'devextreme-license.ts' has been created with the provided license key."
