@ECHO OFF
REM @echo off will suppress the lines from displaying in the cmd window


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------




REM ------------------------------------------------


REM create variable called "Suite" and its value is "allTestsSuite"
SET "Suite=allTestsSuite"


REM ------------------------------------------------


REM create variable called "URL" and its value is "https://stg-hcui.trimbleplatform.ninja/login"
SET "URL=https://stg-hcui.trimbleplatform.ninja/login"


REM ------------------------------------------------


REM create variable called "Folder" and its value is "AllTestsSuite_Stage"
SET "Folder=AllTestsSuite_Stage"


REM ------------------------------------------------




REM ------------------------------------------------
REM ------------------------------------------------
REM -----------------------------------------------


REM call the PassFailUpdate.bat file passing in the arguments of where the start and end folders are
call "helperFileToExcuteAnySuite_STAGE.bat" %Suite% %URL% %Folder%


REM ------------------------------------------------
REM ------------------------------------------------
REM ------------------------------------------------

