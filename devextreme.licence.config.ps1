# Creates the devextreme-license.ts file for DevExtreme license validation

# Prompt user for DevExtreme license key
$secureLicenceKey = Read-Host 'Enter your DevExtreme license key (DevExpress Download Manager -> DevExtreme Subscription)' -AsSecureString
# File name
$file = 'devextreme-license.ts'

# Write a message if the file already exists
$fileExists = Test-Path -Path $file -PathType Leaf
if ($fileExists) {
    Write-Host "File already created: " $file
    $replace = Read-Host "Do you want to change the file? [y/n]"
    if ($replace -eq "n") {
        # No changes.
        Write-Host "Exit. No changes."
        return
    }
}

# Save the licence key 
$licenceKey = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureLicenceKey))
$content = "export const licenseKey = '$licenceKey';"

Set-Content -Path $file -Value $content

Write-Host "File 'devextreme-license.ts' has been created with the provided license key."
