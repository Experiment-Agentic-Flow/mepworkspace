@ECHO OFF
REM @echo off will suppress the lines from displaying in the cmd window

REM start at \hcui-e2e\batchFiles\%Folder% - ex. %Folder% could be stage, dev or prod

REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create variable called "Suite" and its value is "the second parameter passed into this bat file"
SET "Suite=%1"


REM ------------------------------------------------


REM create variable called "URL" and its value is "the first parameter passed into this bat file"
SET "URL=%2"



REM ------------------------------------------------


REM create variable called "Folder" and its value is "the third parameter passed into this bat file"
SET "Folder=%3"


REM ------------------------------------------------


REM move up two levels to get to hcui-e2e folder
REM - \mepworkspace\apps\hcui-e2e
cd ..\..\


REM ------------------------------------------------

REM if the reports folder doesn't exist make one
if not exist ".\reports\" (
	mkdir .\reports
)

REM ------------------------------------------------


REM change to the reports folder to delete the files
REM - hcui-e2e\reports
cd reports


REM ------------------------------------------------


REM delete the files in the reports folder before starting to run the suite so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del *.* /F /Q


REM ------------------------------------------------


REM deletes the folder assets if it exists
IF EXIST "assets" RMDIR "assets" /S /Q


REM ------------------------------------------------


REM deletes the folder fonts if it exists
IF EXIST "fonts" RMDIR "fonts" /S /Q


REM ------------------------------------------------


REM move up one level to get to hcui-e2e folder
REM - \hcui-e2e
cd ..\


REM ------------------------------------------------


REM deletes the folder Retry0 if it exists
IF EXIST ".\Retry0" RMDIR ".\Retry0" /S /Q


REM ------------------------------------------------


REM deletes the folder Retry1 if it exists
IF EXIST ".\Retry1" RMDIR ".\Retry1" /S /Q


REM ------------------------------------------------


REM deletes the folder Retry2 if it exists
IF EXIST ".\Retry2" RMDIR ".\Retry2" /S /Q


REM ------------------------------------------------


REM delete the retryTests file if it exists
IF EXIST retryTests.bat (
    del retryTests.bat
)


REM ------------------------------------------------


REM delete the retryRanTests file if it exists
IF EXIST retryRanTests.bat (
    del retryRanTests.bat
)


REM ------------------------------------------------


REM delete the retryRanTestsTwo file if it exists
IF EXIST retryRanTestsTwo.bat (
    del retryRanTestsTwo.bat
)


REM ------------------------------------------------


REM this should never be left over to delete unless something goes wrong
IF EXIST retryTestsDuce.bat (
    del retryTestsDuce.bat
)


REM ------------------------------------------------


REM multiple it statment logic
REM delete the zz_temp_ files in the spec folder before starting to run the suite so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del .\specs\zz_temp_*.* /F /Q




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM start running the suite for %Folder% - ex. %Folder% could be stage, dev or prod url
REM call protractor protractor.conf.js --suite %Suite%  --params.HCUI_url=%URL%
REM call npm run e2e:feature -- --suite %Suite% --baseUrl=%URL%
call npm run e2e:feature -- --suite %Suite%

REM \mepworkspace\apps\hcui-e2e

REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM multiple it statment logic
REM run the updateMultipleItStatements.bat which updates the failed it statements in a multiple it file to have the letter f in front of the its that failed
REM ex.  it('zzSmoke3' becomes fit('zzSmoke3'
call .\batchFiles\stage\updateMultipleItStatements.bat


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------

cd ..\
REM \mepworkspace\apps\hcui-e2e


REM ------------------------------------------------




REM Retry0
REM suite finished copy everything over to Retry0


REM ------------------------------------------------


REM initial run - move results to Retry0
if not exist ".\Retry0\" (
	mkdir .\Retry0
)


REM ------------------------------------------------


REM create variable called "Retry0" and its value is .\Retry0
SET "Retry0=.\Retry0"


REM ------------------------------------------------


REM copy everything from reports folder to Retry0 folder
REM COPY ".\Reports\*.*" "%Retry0%"
xcopy /s .\Reports %Retry0%


REM ------------------------------------------------


REM copy retryTests.bat to Retry0 folder
COPY "retryTests.bat" "%Retry0%"


REM ------------------------------------------------

REM copy zz_temp_*.* to Retry2 folder
COPY ".\specs\zz_temp_*.*" "%Retry0%"


REM ------------------------------------------------


REM https://ss64.com/nt/delayedexpansion.html
REM Delayed Expansion will cause variables within a batch file to be expanded at execution time rather than at parse time, this option is turned on 
REM Variable expansion means replacing a variable (e.g. %windir%) with its value C:\WINDOWS
REM By default expansion will happen just once, before each line is executed
REM The !delayed! expansion is performed each time the line is executed, or for each loop in a FOR looping command
SETLOCAL ENABLEDELAYEDEXPANSION


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM for loop to add the params.HCUI_url to the end of each line in the retryRanTests.bat file so the retry will use the correct URL
SET "sourcedir1=."
SET "destdir1=."

SET "filename1=%sourcedir1%\retryTests.bat"
SET "outfile1=%destdir1%\retryRanTests.bat"
(
	FOR /f "usebackqdelims=" %%a IN ("%filename1%") DO (
		SET "line1=%%a"
		REM SET "line1=!line1:e2e-spec.ts=e2e-spec.ts --baseUrl=%URL%!"
		REM SET "line1=!line1:e2e-spec.ts=e2e-spec.ts"
		ECHO !line1!
	)
)>"%outfile1%"


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM delete the retryTests.bat file
del retryTests.bat /F /Q


REM ------------------------------------------------

REM if the reports folder doesn't exist make one
if not exist ".\reports\" (
	mkdir .\reports
)

REM ------------------------------------------------


REM Cleanup so next run is clean

REM change to the reports folder to delete the files
REM - \hcui-e2e\reports
cd reports


REM ------------------------------------------------


REM delete the files in the reports folder before starting to run the retry so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del *.* /F /Q


REM ------------------------------------------------


REM deletes the folder assets if it exists
IF EXIST "assets" RMDIR "assets" /S /Q


REM ------------------------------------------------


REM deletes the folder fonts if it exists
IF EXIST "fonts" RMDIR "fonts" /S /Q


REM ------------------------------------------------


REM move up one level to get to hcui-e2e folder
REM - \hcui-e2e
cd ..\


REM ------------------------------------------------


REM Retry1
REM retry the failed tests - first retry




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM run the retry logic for the first time
call retryRanTests.bat



REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------



REM ------------------------------------------------


REM multiple it statment logic
REM delete the zz_temp_ files in the spec folder before starting to run the suite so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del .\specs\zz_temp_*.* /F /Q


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM multiple it statment logic
REM run the updateMultipleItStatements.bat which updates the failed it statements in a multiple it file to have the letter f in front of the its that failed
REM ex.  it('zzSmoke3' becomes fit('zzSmoke3'
call .\batchFiles\stage\updateMultipleItStatements.bat


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------

cd ..\

REM \mepworkspace\apps\hcui-e2e


REM ------------------------------------------------



REM only output should be retryTests.bat plus original retryRanTests.bat


REM Retry1	
REM suite finished copy everything over to Retry1

REM first retry run - move results to Retry1
if not exist ".\Retry1\" (
	mkdir .\Retry1
)


REM ------------------------------------------------


REM create variable called "Retry1" and its value is .\Retry1
SET "Retry1=.\Retry1"


REM ------------------------------------------------


REM copy everything from reports folder to Retry1 folder
REM COPY ".\Reports\*.*" "%Retry1%"
xcopy /s .\Reports %Retry1%


REM ------------------------------------------------


REM copy retryRanTests.bat to Retry1 folder
COPY "retryRanTests.bat" "%Retry1%"


REM ------------------------------------------------


REM copy retryTests.bat to Retry1 folder
COPY "retryTests.bat" "%Retry1%"


REM ------------------------------------------------

REM copy zz_temp_*.* to Retry1 folder
COPY ".\specs\zz_temp_*.*" "%Retry1%"


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM retry a second time since we want an accurate result

REM rename the file so that when the retry logic is called it can put the results into retryRanTestsTwo
REM for loop to add the params.HCUI_url to the end of each line in the retryTests.bat file so the retry will use the correct URL
SET "sourcedir2=."
SET "destdir2=."

SET "filename2=%sourcedir2%\retryTests.bat"
SET "outfile2=%destdir2%\retryRanTestsTwo.bat"
(
	FOR /f "usebackqdelims=" %%b IN ("%filename2%") DO (
		SET "line2=%%b"
		REM SET "line2=!line2:e2e-spec.ts=e2e-spec.ts --baseUrl=%URL%!"
		REM SET "line2=!line2:e2e-spec.ts=e2e-spec.ts"
		ECHO !line2!
	)
)>"%outfile2%"


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM delete the retryTests.bat file
del retryTests.bat /F /Q	


REM ------------------------------------------------


REM Retry1 update Pass/Fail in Retry0

REM first retry run - move results to Retry1
REM navigate to call passFailUpdate.bat

REM change to the stage folder - .\batchFiles\stage
REM - \hcui-e2e\batchFiles\stage
cd .\batchFiles\stage


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM first call to get updated Pass/Fail
REM call the PassFailUpdate.bat file passing in the arguments of where the start and end folders are
call "passFailUpdate.bat" %Retry0% %Retry1%


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM move up one level to get to hcui-e2e folder from Retry1
REM - \hcui-e2e\
cd ..\


REM ------------------------------------------------

REM if the reports folder doesn't exist make one
if not exist ".\reports\" (
	mkdir .\reports
)

REM ------------------------------------------------


REM Cleanup so next run is clean

REM change to the reports folder to delete the files
REM - \hcui-e2e\reports
cd reports


REM ------------------------------------------------


REM delete the files in the reports folder before starting to run the retry so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del *.* /F /Q


REM ------------------------------------------------


REM deletes the folder assets if it exists
IF EXIST "assets" RMDIR "assets" /S /Q


REM ------------------------------------------------


REM deletes the folder fonts if it exists
IF EXIST "fonts" RMDIR "fonts" /S /Q


REM ------------------------------------------------


REM move up one level to get to hcui-e2e folder
REM - \hcui-e2e\
cd ..\


REM ------------------------------------------------


REM retry the failed tests - second retry




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM run the retry logic for the second time
call retryRanTestsTwo.bat


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM multiple it statment logic
REM delete the zz_temp_ files in the spec folder before starting to run the suite so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del .\specs\zz_temp_*.* /F /Q


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM multiple it statment logic
REM run the updateMultipleItStatements.bat which updates the failed it statements in a multiple it file to have the letter f in front of the its that failed
REM ex.  it('zzSmoke3' becomes fit('zzSmoke3'
call .\batchFiles\stage\updateMultipleItStatements.bat


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------

cd ..\

REM \mepworkspace\apps\hcui-e2e


REM ------------------------------------------------




REM ------------------------------------------------


REM Retry2

REM initial run - move results to Retry2

REM create the Retry2 folder if it does not exist
if not exist ".\Retry2\" (
	mkdir .\Retry2
)


REM ------------------------------------------------


REM create variable called "Retry2" and its value is .\Retry2
SET "Retry2=.\Retry2"


REM ------------------------------------------------


REM copy everything from reports folder to Retry2 folder
REM COPY ".\Reports\*.*" "%Retry2%"
xcopy /s .\Reports %Retry2%


REM ------------------------------------------------


REM copy retryRanTestsTwo.bat to the Retry2 folder
COPY "retryRanTestsTwo.bat" "%Retry2%"


REM ------------------------------------------------


REM copy retryTests.bat to the Retry2 folder
COPY "retryTests.bat" "%Retry2%"


REM ------------------------------------------------

REM copy zz_temp_*.* to Retry2 folder
COPY ".\specs\zz_temp_*.*" "%Retry2%"


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM add the URL to retryTests.bat just in case you need to run it manually
REM for loop to add the params.HCUI_url to the end of each line in the retryTests.bat file so the retry will use the correct URL
SET "sourcedir3=."
SET "destdir3=."

SET "filename3=%sourcedir3%\retryTests.bat"
REM using retryTestsDuce.bat as a temp placeholder
SET "outfile3=%destdir3%\retryTestsDuce.bat"
(
	FOR /f "usebackqdelims=" %%c IN ("%filename3%") DO (
		SET "line3=%%c"
		REM SET "line3=!line3:e2e-spec.ts=e2e-spec.ts --baseUrl=%URL%!"
		REM SET "line3=!line3:e2e-spec.ts=e2e-spec.ts"
		ECHO !line3!
	)
)>"%outfile3%"


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM delete the retryTests.bat file
del retryTests.bat /F /Q


REM ------------------------------------------------


REM rename retryTestsDuce.bat to retryTests.bat
rename "retryTestsDuce.bat" "retryTests.bat"


REM ------------------------------------------------


REM change to the stage folder - .\batchFiles\stage
REM - \hcui-e2e\batchFiles\stage
cd .\batchFiles\stage


REM ------------------------------------------------


REM second retry run - move results to Retry2
REM navigate to call passFailUpdate.bat




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM second call to get updated Pass/Fail
REM call the PassFailUpdate.bat file passing in the arguments of where the start and end folders are
call "passFailUpdate.bat" %Retry0% %Retry2%


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM move up one level to get to hcui-e2e folder from Retry1
REM - \hcui-e2e\
cd ..\


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM create dynamic folder to put test results into - TimeStamp
set TimeStamp=%time::=%
Set DateStamp=%date:~-4%%date:~4,2%%date:~7,2%
Set Environment=HCUI_%Folder%_Suite_%Suite%_
Set Underscore=_
Set Target=C:\testResultsFolder\%Folder%\%Environment%%DateStamp%%Underscore%%TimeStamp%
md "%Target%"

REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create dynamic folder to put test results into - Retry0 - initial run results
set TargetRetry0=%Target%\Retry0
md "%TargetRetry0%"


REM ------------------------------------------------


REM create dynamic folder to put test results into - Retry1 - first retry run results
set TargetRetry1=%Target%\Retry1
md "%TargetRetry1%"


REM ------------------------------------------------


REM create dynamic folder to put test results into - Retry2 - second retry run results
set TargetRetry2=%Target%\Retry2
md "%TargetRetry2%"


REM ------------------------------------------------


REM copy the reports folder files into the new dynamic folder
xcopy reports "%Target%" /O /X /E /H /K


REM ------------------------------------------------


REM copy the retryTests.bat, retryRanTestsTwo.bat and retryTests.bat files to the Target folder to help troubleshoot
COPY "retryRanTests.bat" "%Target%"


REM ------------------------------------------------


REM copy retryRanTestsTwo.bat to the Target folder
COPY "retryRanTestsTwo.bat" "%Target%"


REM ------------------------------------------------


REM copy retryTests.bat to the Target folder
COPY "retryTests.bat" "%Target%"




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM copy the Retry0, Retry1 and Retry2 folder files into the Target folder
xcopy Retry0 "%TargetRetry0%" /O /X /E /H /K
xcopy Retry1 "%TargetRetry1%" /O /X /E /H /K
xcopy Retry2 "%TargetRetry2%" /O /X /E /H /K


REM ------------------------------------------------


REM multiple it statment logic - final cleanup
REM delete the zz_temp_ files in the spec folder before starting to run the suite so we have a clean run
REM the /F and /Q make it so you don't have to anwser y to delete the files
del .\specs\zz_temp_*.* /F /Q


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------

