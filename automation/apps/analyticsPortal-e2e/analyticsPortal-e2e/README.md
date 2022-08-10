## What is it ?
This is a project for E2E automation tests for Construction Analytics (CA) application. 
The tests are written in Gherkin language using Specflow BDD framwework and Selenium Webdriver with C# and using XUnit test framework.

Selenium (seleniumhq.org)  open-source software for browser automation - see Selenium WebDriver API
Specflow (specflow.org) a BDD framework for building scalable automated tests using Gherkin language for .NET Framework
xUnit (xunit.net) a free, open source testing tool for .NET Framework

## Project Structure:
```
- mepworkspace 
  	- automation 
   		- apps 
			- SpecflowCA
				- SpecflowCA
					- Pages					(As the framework is page object model based, this folder contains pages. Each page can contain list of elements on that page and functions to manipulate those elements)
						- VisitEachPage.cs (Each page file will have page suffixed to its end)
					- Features       		(This folder contains specflow feature files which will be closely linked to the steps files in the steps folder)  
						- VisitEachPage.feature
					- Steps          		(This folder contains steps definitions generated from the feature file and then customised to run the tests. Basically this is the folder where tests reside)
						- VisitEachPage.cs
		- shared
```

/Features/*.feature - list of steps for tests/test scenarios to be executed for a feature (User story)
/StepDefs/*.cs  -  implemenation of steps from the feature files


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

## URL to project:
[https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse]

## Running Tests
In order to run the tests for this project, after opening the solution in Visual Studio, follow best option of the steps below:
1. Open Test Explorer view, right click on the project and click on **Run Tests** option 
2. Open Test Explorer view, right click on the Feature file  folder and click on **Run** option
3. Open Test Explorer view, navigate down to Test Detail Summary for a test, right click and select on **Run**

NOTE:   All tests are executed from Test Explorer in VS 2019
