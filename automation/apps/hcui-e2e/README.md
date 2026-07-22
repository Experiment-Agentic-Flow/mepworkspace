# hcui-e2e

## What is it ?

This is a project for E2E automation tests for TruEst application. The tests are written in Gherkin language using specflow BDD framwework and selenium webdriver with c#.

## Project Structure:

```
- meporkspace
  	- automation
   		- apps
			- hcui-e2e
				- hcui-e2e
					- Pages					(As the framework is page object model based, this folder contains pages. Each page can contain list of elements on that page and functions to manipulate those elements)
						- AddNumbersPage.cs (Each page file will have page suffixed to its end)
					- Features       		(This folder contains specflow feature files which will be closely linked to the steps files in the steps folder)
						- AddNumbers.feature
					- Steps          		(This folder contains steps definitions generated from the feature file and then customised to run the tests. Basically this is the folder where tests reside)
						- AddNumbersSteps.cs
		- shared
```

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

[https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse)

## Running Tests

In order to run the tests for this project, after opening the solution in Visual Studio, follow either of the steps below:

1. Right click on the project and click on the **Run Tests** option
2. Right click on the steps folder and click on **Run Tests** option
3. Click on **Test** menu option in Visual Studio and click on **Run All Tests**
