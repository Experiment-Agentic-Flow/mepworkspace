set MONOREPO_PATH=D:\_repos\_trimble\mepworkspace
set LCC_PATH=D:\LCC\SRC\trimble.portal

set MONOREPO_DIST_PATH=%MONOREPO_PATH%\dist\apps\livecount-custom-elements
set LCC_DIST_PATH=%LCC_PATH%\src\Trimble.Portal\Scripts\angular-app\dist\angular-app

pushd %MONOREPO_PATH%
call ng build livecount-custom-elements
popd

Robocopy %MONOREPO_DIST_PATH% %LCC_DIST_PATH% /E

pushd %LCC_PATH%\src\Trimble.Portal
call gulp build-l
popd
