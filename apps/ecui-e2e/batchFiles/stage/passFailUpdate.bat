@echo off


REM ------------------------------------------------


REM move up two levels to get to trimble.e2e folder
REM - C:\Projects\trimble.e2e
cd ..\..\


REM ------------------------------------------------


REM create a variable called StartRetry that has the value of the path to the folder passed in - ex. Retry0 - .\Retry0
REM %1 is the first parameter passed into the call of the bat file
SET "StartRetry=%1"


REM ------------------------------------------------


REM change directory to StartRetry folder that the value of the path to the folder passed in
cd %StartRetry%


REM ------------------------------------------------


REM create variable called app0JS which represents the app.js file located in the folder passed in %1
set app0JS=app.js


REM ------------------------------------------------


REM create variable called appJSWithoutSpaces0 which represents the appJSWithoutSpaces0.js file which will hold the info from app.js without spaces
set appJSWithoutSpaces0=appJSWithoutSpaces0.js


REM ------------------------------------------------


REM delete the appJSWithoutSpaces0 file if it exist
if exist "%appJSWithoutSpaces0%" (
	del "%appJSWithoutSpaces0%"
)


REM ------------------------------------------------


REM loop through the app.js file and copy everything to the appJSWithoutSpaces0.js file - this strips out all the blank lines from app.js
for /F "delims=" %%a in (%app0JS%) do (
   echo.%%a>>"%appJSWithoutSpaces0%"
)


REM ------------------------------------------------


REM https://ss64.com/nt/delayedexpansion.html
REM Delayed Expansion will cause variables within a batch file to be expanded at execution time rather than at parse time, this option is turned on 
REM Variable expansion means replacing a variable (e.g. %windir%) with its value C:\WINDOWS
REM By default expansion will happen just once, before each line is executed
REM The !delayed! expansion is performed each time the line is executed, or for each loop in a FOR looping command
SETLOCAL ENABLEDELAYEDEXPANSION


REM ------------------------------------------------


REM delete the 1a_TestDescriptionWithLineNumbers file if it exist
IF EXIST 1a_TestDescriptionWithLineNumbers.txt (
    del 1a_TestDescriptionWithLineNumbers.txt
)


REM ------------------------------------------------


REM delete the 2a_TestPassedWithLineNumbers file if it exist
IF EXIST 2a_TestPassedWithLineNumbers.txt (
    del 2a_TestPassedWithLineNumbers.txt
)


REM ------------------------------------------------


REM delete the 1a_TestDescription file if it exist
IF EXIST 1a_TestDescription.txt (
    del 1a_TestDescription.txt
)


REM ------------------------------------------------


REM delete the 2a_TestPassed file if it exist
IF EXIST 2a_TestPassed.txt (
    del 2a_TestPassed.txt
)




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM need to find the description and passed text with the line number so we know which line number to change later

REM find the string: "description": in aappJSWithoutSpaces0.js with line numbers and store it in 1a_TestDescriptionWithLineNumbers.txt
REM /N Prints the line number before each line that matches
findstr /N "\"description\": " %appJSWithoutSpaces0%>1a_TestDescriptionWithLineNumbers.txt


REM ------------------------------------------------


REM find the string: "passed": in appJSWithoutSpaces0.js with line numbers and store it in 2a_TestPassedWithLineNumbers.txt
REM /N Prints the line number before each line that matches
findstr /N "\"passed\"" %appJSWithoutSpaces0%>2a_TestPassedWithLineNumbers.txt


REM ------------------------------------------------


REM need to find the description and passed text without line numbers to compare the text 
REM to find matches where the description is the same and the passed is different

REM find the string: "description": in appJSWithoutSpaces0.js without line numbers and store it in 1a_TestDescription.txt
findstr "\"description\": " %appJSWithoutSpaces0%>1a_TestDescription.txt


REM ------------------------------------------------


REM find the string: "passed": in appJSWithoutSpaces0.js without line numbers and store it in 2a_TestPassed.txt
findstr "\"passed\"" %appJSWithoutSpaces0%>2a_TestPassed.txt


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


	REM --------------------
	REM description a array
	REM --------------------


REM create variable called "descriptionAWithLineNumbers" and its value is 1a_TestDescriptionWithLineNumbers.txt
set "descriptionAWithLineNumbers=1a_TestDescriptionWithLineNumbers.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 
 

REM ------------------------------------------------


REM loop through 1a_TestDescriptionWithLineNumbers.txt and store the contents into an array called arrayDescriptionAWithLineNumbers[] 
REM /F passes the first blank separated token from each line of each file. Blank lines are skipped
for /F "usebackq delims=" %%a in ("%descriptionAWithLineNumbers%") do ( 
	set /A i+=1 
	call set arrayDescriptionAWithLineNumbers[%%i%%]=%%a 
	call set m=%%i%% 
) 
 

REM ------------------------------------------------


REM loop through the array: "arrayDescriptionAWithLineNumbers[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%m%) do (
REM - using this for debugging
	REM call echo %%arrayDescriptionAWithLineNumbers[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM description a array without line numbers
	REM --------------------


REM create variable called "descriptionA" and its value is 1a_TestDescription.txt
set "descriptionA=1a_TestDescription.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 1a_TestDescription.txt and store the contents into an array called arrayDescriptionA[] 
for /F "usebackq delims=" %%a in ("%descriptionA%") do ( 
	set /A i+=1 
	call set arrayDescriptionA[%%i%%]=%%a 
	call set m=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arrayDescriptionA[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%m%) do (
REM - using this for debugging
	REM call echo %%arrayDescriptionA[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM passed a array
	REM --------------------


REM create variable called "passedAWithLineNumbers" and its value is 2a_TestPassedWithLineNumbers.txt
set "passedAWithLineNumbers=2a_TestPassedWithLineNumbers.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 2a_TestPassedWithLineNumbers.txt and store the contents into an array called arrayPassedAWithLineNumbers[] 
for /F "usebackq delims=" %%a in ("%passedAWithLineNumbers%") do ( 
	set /A i+=1 
	call set arrayPassedAWithLineNumbers[%%i%%]=%%a 
	call set m=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arrayPassedAWithLineNumbers[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%m%) do (
REM - using this for debugging
	REM call echo %%arrayPassedAWithLineNumbers[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM passed a array without line numbers
	REM --------------------

	
REM create variable called "passedA" and its value is 2a_TestPassed.txt
set "passedA=2a_TestPassed.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 
 

REM ------------------------------------------------


REM loop through 2a_TestPassed.txt and store the contents into an array called arrayPassedA[] 
for /F "usebackq delims=" %%a in ("%passedA%") do ( 
	set /A i+=1 
	call set arrayPassedA[%%i%%]=%%a 
	call set m=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arrayPassedA[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%m%) do (
	REM - using this for debugging
	REM call echo %%arrayPassedA[%%i]%% 
REM )


REM ------------------------------------------------


REM first retry aka Retry1

REM - C:\Projects\trimble.e2e
cd ..


REM ------------------------------------------------


REM create a variable called RetryX and its value comes from the second parameter passed into this bat file - %2
SET "Retryx=%2"


REM ------------------------------------------------


REM - C:\Projects\trimble.e2e\Retry1
REM change directory to RetryX - first time this bat file is called it uses Retry1 second time it uses Retry2
cd %RetryX%


REM ------------------------------------------------


REM create variable called "app1Js" and its value is app.js
set app1Js=app.js


REM ------------------------------------------------


REM create variable called "appJSWithoutSpaces1" and its value is appJSWithoutSpaces1.js
set appJSWithoutSpaces1=appJSWithoutSpaces1.js


REM ------------------------------------------------


REM delete the appJSWithoutSpaces1.js file if it exists
if exist "%appJSWithoutSpaces1%" (
	del "%appJSWithoutSpaces1%"
)


REM ------------------------------------------------


REM loop through app.js and create a new file called appJSWithoutSpaces1.js without white space
for /F "delims=" %%a in (%app1Js%) do (
   echo.%%a>> "%appJSWithoutSpaces1%"
)


REM ------------------------------------------------


REM delete the 1b_TestDescriptionWithLineNumbers files if it exists
IF EXIST 1b_TestDescriptionWithLineNumbers.txt (
    del 1b_TestDescriptionWithLineNumbers.txt
)


REM ------------------------------------------------


REM delete the 2b_TestPassedWithLineNumbers files if it exists
IF EXIST 2b_TestPassedWithLineNumbers.txt (
    del 2b_TestPassedWithLineNumbers.txt
)


REM ------------------------------------------------


REM delete the 1b_TestDescription files if it exists
IF EXIST 1b_TestDescription.txt (
    del 1b_TestDescription.txt
)


REM ------------------------------------------------


REM delete the 2b_TestPassed files if it exists
IF EXIST 2b_TestPassed.txt (
    del 2b_TestPassed.txt
)




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM find the string: "description": in appJSWithoutSpaces1.js without line numbers and store it in 1b_TestDescriptionWithLineNumbers.txt
REM /N Prints the line number before each line that matches
findstr /N "\"description\": " %appJSWithoutSpaces1%>1b_TestDescriptionWithLineNumbers.txt


REM ------------------------------------------------


REM find the string: "passed": in appJSWithoutSpaces1.js without line numbers and store it in 2b_TestPassedWithLineNumbers.txt
REM /N Prints the line number before each line that matches
findstr /N "\"passed\"" %appJSWithoutSpaces1%>2b_TestPassedWithLineNumbers.txt


REM ------------------------------------------------


REM find the string: "description": in appJSWithoutSpaces1.js without line numbers and store it in 1b_TestDescription.txt
findstr "\"description\": " %appJSWithoutSpaces1%>1b_TestDescription.txt


REM ------------------------------------------------


REM find the string: "passed": in appJSWithoutSpaces1.js without line numbers and store it in 2b_TestPassed.txt
findstr "\"passed\"" %appJSWithoutSpaces1%>2b_TestPassed.txt


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


	REM --------------------
	REM description b array
	REM --------------------
	

REM create variable called "descriptionBWithLineNumbers" and its value is 1b_TestDescriptionWithLineNumbers.txt
set "descriptionBWithLineNumbers=1b_TestDescriptionWithLineNumbers.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 
 

REM ------------------------------------------------


REM loop through 1b_TestDescriptionWithLineNumbers.txt and store the contents into an array called arrayDescriptionBWithLineNumbers[] 
for /F "usebackq delims=" %%a in ("%descriptionBWithLineNumbers%") do ( 
	set /A i+=1 
	call set arrayDescriptionBWithLineNumbers[%%i%%]=%%a 
	call set n=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arrayDescriptionBWithLineNumbers[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arrayDescriptionBWithLineNumbers[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM description b array without line numbers
	REM --------------------

	
REM ------------------------------------------------


REM create variable called "descriptionB" and its value is 1b_TestDescription.txt
set "descriptionB=1b_TestDescription.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 1b_TestDescription.txt and store the contents into an array called arrayDescriptionB[] 
for /F "usebackq delims=" %%a in ("%descriptionB%") do ( 
	set /A i+=1 
	call set arrayDescriptionB[%%i%%]=%%a 
	call set n=%%i%% 
) 


REM ------------------------------------------------


REM loop through the array: "arrayDescriptionB[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arrayDescriptionB[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM passed b array
	REM --------------------


REM ------------------------------------------------


REM create variable called "passedBWithLineNumbers" and its value is 2b_TestPassedWithLineNumbers.txt
set "passedBWithLineNumbers=2b_TestPassedWithLineNumbers.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 2b_TestPassedWithLineNumbers.txt and store the contents into an array called arrayPassedBWithLineNumbers[] 
for /F "usebackq delims=" %%a in ("%passedBWithLineNumbers%") do ( 
	set /A i+=1 
	call set arrayPassedBWithLineNumbers[%%i%%]=%%a 
	call set n=%%i%% 
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayPassedBWithLineNumbers[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arrayPassedBWithLineNumbers[%%i]%% 
REM )


REM ------------------------------------------------


	REM --------------------
	REM passed b array without line numbers
	REM --------------------

	
REM ------------------------------------------------


REM create variable called "passedB" and its value is 2b_TestPassed.txt
set "passedB=2b_TestPassed.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 2b_TestPassed.txt and store the contents into an array called arrayPassedB[] 
for /F "usebackq delims=" %%a in ("%passedB%") do ( 
	set /A i+=1 
	call set arrayPassedB[%%i%%]=%%a 
	call set n=%%i%% 
) 


REM ------------------------------------------------

 
REM loop through the array: "arrayPassedB[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arrayPassedB[%%i]%% 
REM )


REM ------------------------------------------------


REM delete the 3_descriptionsWithPassAndTrue file if it exist
IF EXIST 3_descriptionsWithPassAndTrue.txt (
    del 3_descriptionsWithPassAndTrue.txt
)


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM find where false changed to true
REM and the description is the same
REM the call echo commands below are for debugging

REM outter for loop is looping through m which is the number of records in descriptionA and passedA
for /L %%i in (1,1,%m%) do (
	REM inner for loop is looping through n which is the number of records in descriptionB and passedB
	for /L %%j in (1,1,%n%) do ( 
		REM if the description of a is the same and b and the passed from a is different from b then add the line number of the passed a into 3_descriptionsWithPassAndTrue.txt
		IF !arrayDescriptionA[%%i]!==!arrayDescriptionB[%%j]! if NOT !arrayPassedA[%%i]!==!arrayPassedB[%%j]! (
			REM call echo %%arrayDescriptionA[%%i]%%
			REM call echo %%arrayDescriptionAWithLineNumbers[%%i]%%
			REM call echo %%arrayPassedA[%%i]%%
			REM call echo %%arrayDescriptionB[%%j]%%
			REM call echo %%arrayPassedB[%%j]%%
			call echo %%arrayPassedAWithLineNumbers[%%i]%%>>3_descriptionsWithPassAndTrue.txt
		)	
	)	
)

REM the nested for loop above returns the line number and text of the passed section of app.js - ex. 108:        "passed": true, 


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------





REM ------------------------------------------------


	REM --------------------
	REM descriptions with different pass/fail results array
	REM --------------------


REM ------------------------------------------------


REM create variable called "descriptionsWithPassAndTrue" and its value is 3_descriptionsWithPassAndTrue.txt
set "descriptionsWithPassAndTrue=3_descriptionsWithPassAndTrue.txt"


REM ------------------------------------------------


REM create variable called A and its value is 0 
REM /A – This switch is used if the value needs to be numeric in nature. 
set /A i=0 


REM ------------------------------------------------


REM loop through 3_descriptionsWithPassAndTrue.txt and store the contents into an array called arrayDescriptionsWithPassAndTrue[] 
for /F "usebackq delims=" %%a in ("%descriptionsWithPassAndTrue%") do ( 
	set /A i+=1 
	call set arrayDescriptionsWithPassAndTrue[%%i%%]=%%a 
	call set n=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arrayDescriptionsWithPassAndTrue[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arrayDescriptionsWithPassAndTrue[%%i]%% 
REM )


REM ------------------------------------------------


REM delete the 4_descriptionsLineNumbers file if it exists
IF EXIST 4_descriptionsLineNumbers.txt (
    del 4_descriptionsLineNumbers.txt
)


REM ------------------------------------------------


REM loop through 3_descriptionsWithPassAndTrue.txt and store results in 4_descriptionsLineNumbers.txt
for /f "delims=:" %%a in ('Type "%descriptionsWithPassAndTrue%"') do (
    echo %%a%>>4_descriptionsLineNumbers.txt
)


REM ------------------------------------------------


REM create variable called "descriptionsLineNumbers" and its value is 4_descriptionsLineNumbers.txt
set "descriptionsLineNumbers=4_descriptionsLineNumbers.txt"


REM ------------------------------------------------


REM loop through 4_descriptionsLineNumbers.txt and store the contents into an array called arraydescriptionsLineNumbers[] 
for /F "usebackq delims=" %%a in ("%descriptionsLineNumbers%") do ( 
	set /A i+=1 
	call set arraydescriptionsLineNumbers[%%i%%]=%%a 
	call set n=%%i%% 
)


REM ------------------------------------------------

 
REM loop through the array: "arraydescriptionsLineNumbers[]" and print the contents to the windows console  
REM The /L switch is used to denote that the loop is used for iterating through ranges. 
REM The IN list contains of 3 values. The lowerlimit, the increment, and the upperlimit. 

REM for /L %%i in (1,1,%n%) do (
REM - using this for debugging
	REM call echo %%arraydescriptionsLineNumbers[%%i]%% 
REM )


REM ------------------------------------------------


REM https://stackoverflow.com/questions/15067964/edit-a-specific-line-in-text-file-using-batch-command
REM 1. This bat file must be called with two argument
REM 2. Use a FOR LOOP to echo the first few lines to a temp file
REM 3. Add a new line using the version passed as an argument
REM 4. Continue to output the rest of the file to append the remaining lines to the temp file
REM 5. Copy the temp file to the original file
REM 6. Delete the temp file


REM ------------------------------------------------


REM need to loop through all records found


REM create variable called "appJS0FromRetry0" and its value is ..\%StartRetry%\%appJSWithoutSpaces0%
set appJS0FromRetry0=..\%StartRetry%\%appJSWithoutSpaces0%


REM ------------------------------------------------


REM create variable called "TempAppJS0FromRetry0" and its value is TempAppJS0FromRetry0.js
set TempAppJS0FromRetry0=TempAppJS0FromRetry0.js


REM ------------------------------------------------


REM create variable called "appJS1" and its value is appJS1.js
set appJS1=appJS1.js


REM ------------------------------------------------


REM create variable called "TempAppJS1" and its value is TempAppJS1.js
set TempAppJS1=TempAppJS1.js


REM ------------------------------------------------



REM copy appJS0FromRetry0 to the TempAppJS0FromRetry0
copy /y "%appJS0FromRetry0%" "%TempAppJS0FromRetry0%"


REM ------------------------------------------------


REM create variable called "TempFile" and its value is TempFile2.js
set TempFile=TempFile2.js


REM ------------------------------------------------


REM delete the TempFile file if it exists
if exist "%TempFile%" (
	del "%TempFile%"
)


REM ------------------------------------------------


REM - If you are have problems echoing the characters \ & | > < ^ ! then you have EnableDelayedExpansion set.
REM - EnableDelayedExpansion was needed because of the Cnt variable below in order
REM - to match for the line number that was found that needs to be updated from fail to pass


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "one=    if (prevItem) {"
set "oneB=    if (^!prevItem) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "two=    } else if (getSpec(item.description) == getSpec(prevItem.description)) {"
set "twoB=    } else if (getSpec(item.description) ^!== getSpec(prevItem.description)) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "three=    if ((item.logErrors) && item.browserLogs && item.browserLogs.length > 0) {"
set "threeB=    if ((^!item.logWarnings ^|^| ^!item.logErrors) && item.browserLogs && item.browserLogs.length > 0) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "four=        if (initialColumnSettings.displayTime == undefined) {"
set "fourB=        if (initialColumnSettings.displayTime ^!== undefined) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "five=            // initial settings have be inverted because the html bindings are inverted (e.g. ctrl.displayTime)"
set "fiveB=            // initial settings have be inverted because the html bindings are inverted (e.g. ^!ctrl.displayTime)"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "fiveC=            this.displayTime = initialColumnSettings.displayTime;"
set "fiveD=            this.displayTime = ^!initialColumnSettings.displayTime;"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "seven=        if (initialColumnSettings.displayBrowser == undefined) {"
set "sevenB=        if (initialColumnSettings.displayBrowser ^!== undefined) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "eight=            this.displayBrowser = initialColumnSettings.displayBrowser; // same as above"
set "eightB=            this.displayBrowser = ^!initialColumnSettings.displayBrowser; // same as above"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "nine=        if (initialColumnSettings.displaySessionId == undefined) {"
set "nineB=        if (initialColumnSettings.displaySessionId ^!== undefined) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "ten=            this.displaySessionId = initialColumnSettings.displaySessionId; // same as above"
set "tenB=            this.displaySessionId = ^!initialColumnSettings.displaySessionId; // same as above"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "eleven=        if (initialColumnSettings.displayOS == undefined) {"
set "elevenB=        if (initialColumnSettings.displayOS ^!== undefined) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "twelve=            this.displayOS = initialColumnSettings.displayOS; // same as above"
set "twelveB=            this.displayOS = ^!initialColumnSettings.displayOS; // same as above"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "thirteen=        if (initialColumnSettings.inlineScreenshots == undefined) {"
set "thirteenB=        if (initialColumnSettings.inlineScreenshots ^!== undefined) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "fourteen=        $scope.searchSettings.allselected = $scope.searchSettings.allselected;"
set "fourteenB=        $scope.searchSettings.allselected = ^!$scope.searchSettings.allselected;"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "fifteen=        if ($scope.searchSettings.allselected) {"
set "fifteenB=        if (^!$scope.searchSettings.allselected) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "sixteen=        for (var i in this.results) {"
set "sixteenB=        //for (var i in this.results) {"

set "sixteenC=            var result = this.results[i];"
set "sixteenD=            //var result = this.results[i];"

set "sixteenE=            if (result.pending) {"
set "sixteenF=            //if (result.pending) {"

set "sixteenG=        var passCount = 0;"
set "sixteenH=        var passCount = 0; for (var i in this.results) { var result = this.results[i];"

set "sixteenI=        var pendingCount = 0;"
set "sixteenJ=        var pendingCount = 0; for (var i in this.results) { var result = this.results[i]; if (result.pending) {"

set "sixteenK=        var failCount = 0;"
set "sixteenL=        var failCount = 0; for (var i in this.results) { var result = this.results[i]; if (result.passed && "
set "sixteenM=^!result.pending) {"

set "sixteenN=        var failCount = 0; for (var i in this.results) { var result = this.results[i]; if (result.passed && result.pending) {"
set "sixteenO=        var failCount = 0; for (var i in this.results) { var result = this.results[i]; if (^!result.passed && "
set "sixteenP=^!result.pending) {"



REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "seventeen=        if (items) {"
set "seventeenB=        if (^!items) {"


REM ------------------------------------------------


REM these are used to fix the issue with EnableDelayedExpansion removing the characters \ & | > < ^ ! from the file
set "eighteen=                } else if (searchSettings.failed && item.pending || hasLog) {"
set "eighteenB=                } else if (searchSettings.failed && ^!item.passed && item.pending || hasLog) {"

set "eighteenC=                } else if (searchSettings.failed && item.passed && item.pending || hasLog) {"
set "eighteenD=                } else if (searchSettings.failed && ^!item.passed && "
set "eighteenE=^!item.pending || hasLog) {"





REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM loop through the 4_descriptionsLineNumbers.txt which has all the line numbers that need to be changed from passed: false to passed: true
for /F "delims=" %%y in (4_descriptionsLineNumbers.txt) do (
		
	SET /A ReplaceLine=%%y
	
	setlocal enabledelayedexpansion
	set /A Cnt=1
	for /F "delims=" %%a in (%TempAppJS0FromRetry0%) do (
		
		if !Cnt!==!ReplaceLine! (
			echo."passed": true,>> "%TempFile%"
			set /A Cnt+=1			
		) else (
			echo.%%a>> "%TempFile%"
			set /A Cnt+=1
		)
	)
	
	REM copy TempFile to TempAppJS0FromRetry0 so that for the next iteration it has all the changed data from prior loop
	copy /y "%TempFile%" "%TempAppJS0FromRetry0%"
	
	REM Delete the TempFile so we have an empty file to store the changes to for the next iteration
	del "%TempFile%"
	
	endlocal

)




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM loop through and change all the places where the characters \ & | > < ^ ! are missing with the correct values
(		
	for /F "delims=" %%a in (%TempAppJS0FromRetry0%) do (
		
		if %%a==!one! (		
			echo.!oneB!>> "%TempFile%"
		) else if %%a==!two! (		
			echo.!twoB!>> "%TempFile%"
		) else if %%a==!three! (		
			echo.!threeB!>> "%TempFile%"
		) else if %%a==!four! (		
			echo.!fourB!>> "%TempFile%"
		) else if %%a==!five! (		
			echo.!fiveB!>> "%TempFile%"
		) else if %%a==!fiveC! (		
			echo.!fiveD!>> "%TempFile%"
		) else if %%a==!six! (		
			echo.!sixB!>> "%TempFile%"
		) else if %%a==!seven! (		
			echo.!sevenB!>> "%TempFile%"
		) else if %%a==!eight! (		
			echo.!eightB!>> "%TempFile%"
		) else if %%a==!nine! (		
			echo.!nineB!>> "%TempFile%"
		) else if %%a==!ten! (		
			echo.!tenB!>> "%TempFile%"
		) else if %%a==!eleven! (		
			echo.!elevenB!>> "%TempFile%"
		) else if %%a==!twelve! (		
			echo.!twelveB!>> "%TempFile%"
		) else if %%a==!thirteen! (		
			echo.!thirteenB!>> "%TempFile%"
		) else if %%a==!fourteen! (		
			echo.!fourteenB!>> "%TempFile%"
		) else if %%a==!fifteen! (		
			echo.!fifteenB!>> "%TempFile%"
		) else if %%a==!sixteen! (
			echo.!sixteenB!>> "%TempFile%"
		) else if %%a==!sixteenC! (
			echo.!sixteenD!>> "%TempFile%"
		) else if %%a==!sixteenE! (
			echo.!sixteenF!>> "%TempFile%"
		) else if %%a==!sixteenG! (
			echo.!sixteenH!>> "%TempFile%"
		) else if %%a==!sixteenI! (
			echo.!sixteenJ!>> "%TempFile%"
		) else if %%a==!sixteenK! (
			echo.!sixteenL!!sixteenM!>> "%TempFile%"
		) else if %%a==!sixteenN! (
			echo.!sixteenO!!sixteenP!>> "%TempFile%"
		) else if %%a==!seventeen! (		
			echo.!seventeenB!>> "%TempFile%"
		) else if %%a==!eighteen! (		
			echo.!eighteenB!>> "%TempFile%"
		) else if %%a==!eighteenC! (		
			echo.!eighteenD!!eighteenE!>> "%TempFile%"
		) else (
			echo.%%a>> "%TempFile%"
		)
		REM set /A count+=1		
	)
	
	REM copy TempFile to TempAppJS0FromRetry0 so that for the next iteration it has all the changed data from prior loop
	copy /y "%TempFile%" "%TempAppJS0FromRetry0%"
	
	REM Delete the TempFile so we have an empty file to store the changes to for the next iteration
	del "%TempFile%"
)


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM copy TempAppJS0FromRetry0 which has the final changes in it to appJS1
copy /y "%TempAppJS0FromRetry0%" "%appJS1%"


REM ------------------------------------------------


REM move up one level to get to trimble.e2e folder
REM - C:\Projects\trimble.e2e
cd ..\


REM ------------------------------------------------


REM change directory to StartRetry
cd %StartRetry%


REM ------------------------------------------------


REM copy ..\%RetryX%\%appJS1% to %appJS1
copy /y "..\%RetryX%\%appJS1%" "%appJS1%"




REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


REM the appBackup.js and appBackup2.js files are used to keep track of the original app.js before it was modified in case something goes wrong

REM if appBackup.js is present then copy app.js to appBackup2.js and delete app.js and copy appJS1 to app.js
REM otherwise just copy app.js to appBackup.js and delete app.js and copy appJS1 to app.js
IF EXIST appBackup.js (
    copy /y "app.js" "appBackup2.js"	
	del app.js
	copy /y "%appJS1%" "app.js"
) else (
	copy /y "app.js" "appBackup.js"
	del app.js
	copy /y "%appJS1%" "app.js"

)

REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------


