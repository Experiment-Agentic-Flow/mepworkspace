@echo off
REM @echo off will suppress the lines from displaying in the cmd window


REM ------------------------------------------------


REM move up two levels to get to trimble.e2e folder
REM - C:\Projects\trimble.e2e
cd .\reports\


REM ------------------------------------------------


REM create variable called "fileWithMultipleIts" and its value is fileWithMultipleIts.txt
set "fileWithMultipleIts=fileWithMultipleIts.txt"


REM ------------------------------------------------


REM delete the 1nameOfItStatements file if it exists
IF EXIST 1nameOfItStatements.txt (
    del 1nameOfItStatements.txt
)


REM ------------------------------------------------


REM delete the 2nameOfItStatementsWithFit file if it exists
IF EXIST 2nameOfItStatementsWithFit.txt (
    del 2nameOfItStatementsWithFit.txt
)


REM ------------------------------------------------


REM delete the 3nameOfSpecs file if it exists
IF EXIST 3nameOfSpecs.txt (
    del 3nameOfSpecs.txt
)


REM ------------------------------------------------


REM delete the 4zz_temp_nameOfSpecs file if it exists
IF EXIST 4zz_temp_nameOfSpecs.txt (
    del 4zz_temp_nameOfSpecs.txt
)




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM find the it statement and store in 1nameOfItStatements.txt
for /f "delims=: tokens=1" %%a in ('Type "%fileWithMultipleIts%"') do (
    echo %%a%>>1nameOfItStatements.txt
)


REM ------------------------------------------------


REM find the it statement and add f to make fit and store in 2nameOfItStatementsWithFit.txt
for /f "delims=: tokens=3" %%b in ('Type "%fileWithMultipleIts%"') do (
    echo %%b%>>2nameOfItStatementsWithFit.txt
)


REM ------------------------------------------------


REM find the spec file and store in 3nameOfSpecs.txt
for /f "delims=: tokens=2" %%c in ('Type "%fileWithMultipleIts%"') do (
    echo %%c%>>3nameOfSpecs.txt
)


REM ------------------------------------------------


REM find the spec file and add zz_temp_ to the beginning of spec file name and store in 4zz_temp_nameOfSpecs.txt
for /f "delims=: tokens=2" %%d in ('Type "%fileWithMultipleIts%"') do (
    echo zz_temp_%%d%>>4zz_temp_nameOfSpecs.txt
)


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create variable called i and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM loop through 1nameOfItStatements.txt and store the contents into an array called arrayNameOfItStatements[] 
for /F "usebackq delims=" %%e in ("1nameOfItStatements.txt") do ( 
	set /A i+=1 
	call set arrayNameOfItStatements[%%i%%]=%%e
	call set w=%%i%% 
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayNameOfItStatements[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%w%) do (
	REM - using this for debugging
	REM call echo %%arrayNameOfItStatements[%%i]%% 
REM )


REM ------------------------------------------------


REM create variable called j and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A j=0 


REM ------------------------------------------------


REM loop through 2nameOfItStatementsWithFit.txt and store the contents into an array called arrayNameOfItStatementsWithFit[] 
for /F "usebackq delims=" %%f in ("2nameOfItStatementsWithFit.txt") do ( 
	set /A j+=1 
	call set arrayNameOfItStatementsWithFit[%%j%%]=%%f
	call set x=%%j%% 
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayNameOfItStatementsWithFit[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%x%) do (
	REM - using this for debugging
	REM call echo %%arrayNameOfItStatementsWithFit[%%i]%% 
REM )


REM ------------------------------------------------

REM create variable called k and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A k=0 


REM ------------------------------------------------


REM loop through 3nameOfSpecs.txt and store the contents into an array called arrayNameOfSpecs[] 
for /F "usebackq delims=" %%g in ("3nameOfSpecs.txt") do ( 
	set /A k+=1 
	call set arrayNameOfSpecs[%%k%%]=%%g
	call set y=%%k%%
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayNameOfSpecs[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%y%) do (
	REM - using this for debugging
	REM call echo %%arrayNameOfSpecs[%%i]%% 
REM )


REM ------------------------------------------------

REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A l=0 


REM ------------------------------------------------


REM loop through 4zz_temp_nameOfSpecs.txt and store the contents into an array called arrayZZ_temp_NameOfSpecs[] 
for /F "usebackq delims=" %%h in ("4zz_temp_nameOfSpecs.txt") do ( 
	set /A l+=1 
	call set arrayZZ_temp_NameOfSpecs[%%l%%]=%%h
	call set z=%%l%% 
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayZZ_temp_NameOfSpecs[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%z%) do (
	REM - using this for debugging
	REM call echo %%arrayZZ_temp_NameOfSpecs[%%i]%% 
REM )


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM currently in c:\Projects\trimble.e2e\reports\
cd ..\.tmp\serve\app\specs\smoke


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------



REM loop through arrayNameOfSpecs array and copy the files in the arrayNameOfSpecs array and append zz_temp_ to each file
REM ex. file1.spec.js will be copied and renamed to zz_temp_file1.spec.js
for /L %%k in (1,1,%x%) do (
	 
	call copy %%arrayNameOfSpecs[%%k]%% zz_temp_%%arrayNameOfSpecs[%%k]%%
	
)


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------



REM ------------------------------------------------


REM Powershell


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM loop through the the arrays and call the callPowershell function below to do a simple find and replace for all the it statments and replace it with fit
REM ex. file.spec.js with it(test1) becomes zz_temp_file1.spec.js with fit(test1)
for /L %%p in (1,1,%x%) do (
 
	REM dynamcially call the :callPowershell function passing in 4 parameters and each iteration through the loop sends new data to the powershell command below
	call :callPowershell %%arrayZZ_temp_NameOfSpecs[%%p]%%, %%arrayNameOfItStatements[%%p]%%, %%arrayNameOfItStatementsWithFit[%%p]%%, %%arrayZZ_temp_NameOfSpecs[%%p]%%
	
)
EXIT /B %ERRORLEVEL%

:callPowershell

	REM Powershell to do a simple find and replace for all the it statments and replace it with fit
	REM ex. file.spec.js with it(test1) becomes zz_temp_file1.spec.js with fit(test1)
	REM powershell -Command "(gc myFile.txt) -replace 'foo', 'bar' | Out-File myFile.txt"
	REM arrayZZ_temp_NameOfSpecs = %~1, arrayNameOfItStatements[] = %~2, arrayNameOfItStatementsWithFit[] = %~3, arrayZZ_temp_NameOfSpecs[] = %~4 in the :callPowershell function, 
	call powershell -Command "(gc %~1) -replace '%~2', '%~3' | Out-File -encoding ASCII %~4"

EXIT /B 0


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------

cd c:\Projects\trimble.e2e


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


































