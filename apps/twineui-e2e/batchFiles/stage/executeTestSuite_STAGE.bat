@ECHO OFF
REM @echo off will suppress the lines from displaying in the cmd window


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create variable called "Suite" and its value is "testSuiteTwineUI"
SET "Suite=testSuiteTwineUI"


REM ------------------------------------------------


REM create variable called "URL" and its value is "https://stg-twine.trimbleplatform.ninja/"
SET "URL=https://stg-twine.trimbleplatform.ninja/"


REM ------------------------------------------------


REM create variable called "Folder" and its value is "TWINE_testSuite_Stage"
SET "Folder=TWINE_TestSuite_Stage"


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM -----------------------------------------------


REM call the PassFailUpdate.bat file passing in the arguments of where the start and end folders are
call "helperFileToExcuteAnySuite_STAGE.bat" %Suite% %URL% %Folder%


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------

