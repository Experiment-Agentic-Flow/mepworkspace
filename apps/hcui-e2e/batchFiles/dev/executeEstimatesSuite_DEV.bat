@ECHO OFF
REM @echo off will suppress the lines from displaying in the cmd window


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create variable called "Suite" and its value is "Estimates"
SET "Suite=Estimates"


REM ------------------------------------------------


REM create variable called "URL" and its value is "https://dev-hcui.trimbleplatform.ninja"
SET "URL=https://dev-hcui.trimbleplatform.ninja"


REM ------------------------------------------------


REM create variable called "Folder" and its value is "EstimatesSuite_Dev"
SET "Folder=EstimatesSuite_Dev"


REM ------------------------------------------------


cd ..\stage


REM ------------------------------------------------





REM ------------------------------------------------
REM ------------------------------------------------
REM -----------------------------------------------


REM call the PassFailUpdate.bat file passing in the arguments of where the start and end folders are
call "helperFileToExcuteAnySuite_STAGE.bat" %Suite% %URL% %Folder%


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------

