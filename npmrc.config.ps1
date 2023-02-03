# Creates the npmrc file for Artifactory access
Write-Host "Start .npmrc file creation"

# Before creation ask the user to obtain the artifactory API Key
$apiKeyExist = Read-Host "Do you have the Artifactory API Key? [y/n]"
if ($apiKeyExist -eq "n") {
    # No changes.
    Write-Host "Exit. Get the API Key and run again, use the section npmrc creation from README doc."
    return
}

# File path and name. At the same level with package.json
$file = '.npmrc'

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

# Add MEP-SharedVirtual-NPM package if missing
if ($fileExists -And (Select-String -Path $file -Pattern "MEP-SharedVirtual-NPM" -SimpleMatch -Quiet)) {
    # No changes. The registry is already added.
    Write-Host "Exit. No changes. The registry is already added."
    return
}
else {
    # Get user email
    $email = Read-Host 'Enter your email: (youremail@trimble.com)'
    # Get password
    $securePassword = Read-Host 'Artifactory API Key (User Profile -> API Key)' -AsSecureString
    $password = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword))
    # Encode the password to base64
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($password)
    $encodePassword = [Convert]::ToBase64String($bytes)    
    
    # Register the new package: MEP-SharedVirtual-NPM
    $newLine = "`r`n"
    $fileContent = ';Register MEP-SharedVirtual-NPM'
    $fileContent += $newLine + '@mep:registry=https://artifactory.trimble.tools/artifactory/api/npm/MEP-SharedVirtual-NPM/'
    $fileContent += $newLine + '@materia:registry=https://artifactory.trimble.tools/artifactory/api/npm/technology-virtual-npm/'
    $fileContent += $newLine + '@technology:registry=https://artifactory.trimble.tools/artifactory/api/npm/technology-virtual-npm/'
    $fileContent += $newLine + '@trimble-creator:registry=https://artifactory.trimble.tools/artifactory/api/npm/technology-virtual-npm/'
    $fileContent += $newLine + '@twebcomponents:registry=https://artifactory.trimble.tools/artifactory/api/npm/MEP-SharedVirtual-NPM/'
    $fileContent += $newLine + '//artifactory.trimble.tools/artifactory/:_password=' + $encodePassword
    $fileContent += $newLine + '//artifactory.trimble.tools/artifactory/:username=' + $email
    $fileContent += $newLine + '//artifactory.trimble.tools/artifactory/:email=' + $email
    $fileContent += $newLine + '//artifactory.trimble.tools/artifactory/:always-auth=true'
    Add-Content $file $fileContent
    
    Write-Host "Package added see: " $file
}