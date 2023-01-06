## What is it ?
This is a project for E2E automation tests for Trimble Construction Analytics (CA) application. 
The tests are written in C# and using Specflow BDD framwework, Selenium Webdriver 4.x and XUnit test framework.

Selenium (seleniumhq.org)  open-source software for browser automation - see Selenium WebDriver API
Specflow (specflow.org) a BDD framework for building scalable automated tests using Gherkin domain language for .NET Framework
xUnit (xunit.net) a free, open source testing tool for .NET Framework

## Project Structure:
```
- mepworkspace 
  	- automation 
   		- apps 
			  - analyticsPortal-e2e
				  - analyticsPortal-e2e
					  - Pages					     (This folder contains page object classes for this page-object-model based framework. Each page file with 'Page' suffix)
						  - VisitEachPage.cs 
					  - Features       		 (This folder contains Specflow feature files which are closely linked to steps files in the /Steps folder)  
						  - VisitEachPage.feature
					  - Steps          		 (This folder contains steps definitions generated from the feature file)
						  - VisitEachPageSteps.cs
		- shared
```
/Pages/*.cs  - list of Page object classes, each page contains list of elements for that page and functions to access those elements
/Features/*.feature - list of steps in plain English, for the test scenarios to be executed for a feature
/Steps/*.cs  -  implementation of steps(methods) to execute from the feature files


## Project Dependencies:
In addition to the default dependencies, following NuGet packages are installed:
- Selenium.Webdriver
- Selenium.Webdriver.Chromedriver
- Shoudly
- Specflow
- Specflow.Assist.Dynamic
- Specflow.xUnit
- xunit
- xunit.runner.visualstudio
- Microsoft.NET.Test.Sdk
- Microsoft.Extensions.Configuration
- Newtonsoft.Json

## URL to project:
[https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse]

## Running Tests
To run the tests for this project:  open the solution in Visual Studio and follow best option below:
1. Open Test Explorer view, right click on the project or Feature file folder and click on **Run** option 
2. Open Test Explorer view, navigate down to Test Detail Summary for an individual test, right click and select on **Run**

NOTE:   All tests can be executed from Test Explorer in VS 2019, or using Specflow command-line execution
