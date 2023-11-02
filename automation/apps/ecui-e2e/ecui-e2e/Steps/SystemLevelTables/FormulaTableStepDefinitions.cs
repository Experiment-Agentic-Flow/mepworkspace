using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;

namespace ecui_e2e.Steps.SystemLevelTables
{
  [Binding]
  public class FormulaTableStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private FormulasTablePage _formulasTablePage;
    private EditSystemFormulaPage _editSystemFormulaPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private VariablesCardPage _variablesCardPage;
    private FormulaCardPage _formulaCardPage;
    private BreadcrumbsPage _breadcrumbsPage;
    private Formula _formula;
    private Formula _formulaExpected;
    private FormulasTableHelper _formulasTableHelper;
    private ScenarioContext _scenarioContext;

    public FormulaTableStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, FormulasTablePage formulasTablePage, SpinnerContainerPage spinnerContainerPage, RandomGeneratorHelper randomGeneratorHelper, EditSystemFormulaPage editSystemFormulaPage, VariablesCardPage variablesCardPage, FormulaCardPage formulaCardPage, BreadcrumbsPage breadcrumbsPage, Formula formula, Formula formulaExpected, FormulasTableHelper formulasTableHelper, ScenarioContext scenarioContext)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _formulasTablePage = formulasTablePage;
      _spinnerContainerPage = spinnerContainerPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _editSystemFormulaPage = editSystemFormulaPage;
      _variablesCardPage = variablesCardPage;
      _formulaCardPage = formulaCardPage;
      _breadcrumbsPage = breadcrumbsPage;
      _formula = formula;
      _formulaExpected = formulaExpected;
      _formulasTableHelper = formulasTableHelper;
      _scenarioContext = scenarioContext;
    }

    [Given(@"the cost library admin is on the formulas table page")]
    public void GivenTheCostLibraryAdminIsOnTheFormulaTablePage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable");
        _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      }
    }

    [When(@"the cost library admin clicks the Add button on the formulas table page")]
    public void WhenTheCostLibraryAdminClicksTheAddButtonOnTheFormulasTablePage()
    {
      _formulasTableHelper.ClickAddButton();
    }

    [Then(@"the edit system formula page should be opened")]
    public void ThenTheEditSystemFormulaPageShouldBeOpened()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Contains(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable/", currentUrl);
    }

    [When(@"returns to the formulas table page")]
    public void WhenReturnsToTheFormulasTablePage()
    {
      _formulasTableHelper.ClickBreadcrumbOnTheEditSystemFormulaPage();
    }

    [Then(@"the formulas table should contain the new system formula")]
    public void ThenTheFormulasTableShouldContainTheNewSystemFormula()
    {
      Assert.Contains(_formulasTableHelper.Formula.FormulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"a new system formula is added to the formulas table")]
    public void GivenANewSystemFormulaIsAddedToTheFormulasTable()
    {
      _formulasTableHelper.ClickAddButton();
      _formulasTableHelper.ClickBreadcrumbOnTheEditSystemFormulaPage();
    }

    [Given(@"the more button on the system formula is clicked")]
    public void GivenTheMoreButtonOnTheSystemFormulaIsClicked()
    {
      _formulasTablePage.ClickMoreButtonByFormulaName(_formulasTableHelper.Formula.FormulaName);
    }

    [When(@"the cost library admin selects the delete option from the formula more menu")]
    public void WhenTheCostLibraryAdminSelectsTheDeleteOptionFromTheFormulaMoreMenu()
    {
      int count = _formulasTablePage.GetSystemFormulasCount();
      _formulasTablePage.ClickMoreDeleteByFormulaName(_formulasTableHelper.Formula.FormulaName);
      _formulasTablePage.WaitUntilFormulaRowCountChanges(count);
    }

    [Then(@"the system formula should be deleted")]
    public void ThenTheSystemFormulaShouldBeDeleted()
    {
      Assert.DoesNotContain(_formulasTableHelper.Formula.FormulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"edit system formula page is opened")]
    public void GivenEditSystemFormulaPageIsOpened()
    {
      _formulasTableHelper.OpenASystemFormulaPage();
    }

    [When(@"the cost library admin updates the formula name with a ""([^""]*)"" value")]
    public void WhenTheCostLibraryAdminUpdatesTheFormulaNameWithAValue(string expression)
    {
      if (expression == "unique")
      {
        _formula.FormulaName = _randomGeneratorHelper.RandomString(4);
      }
      _editSystemFormulaPage.EditFormulaName(_formula.FormulaName);
    }

    [Given(@"a variable is added")]
    [When(@"adds a variable with the following details")]
    public void WhenAddsAVariableWithTheFollowingDetails(Table table)
    {
      var variableInfo = table.CreateInstance<Variable>();
      _formula.Variables = new List<Variable>();
      _scenarioContext["variableName"] = variableInfo.Name;
      _formulasTableHelper.AddAVariable(variableInfo.Name, variableInfo.Unit, variableInfo.Note, variableInfo.InitialValue, variableInfo.Minimum, variableInfo.Maximum);
      _formula.Variables.Add(variableInfo);
    }

    [Then(@"the changes made to the system formula must be saved")]
    public void ThenTheChangesMadeToTheSystemFormulaMustBeSaved()
    {
      _webDriverManager.WebDriver.Navigate().Refresh();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
      GetFormulaHelper();
      Assert.Equal(_formula, _formulaExpected);
    }
    public void GetFormulaHelper()
    {
      _formulaExpected.FormulaName = _editSystemFormulaPage.GetFormulaName();
      _formulaExpected.Variables = new List<Variable>();
      _formulaExpected.Variables = _formulasTableHelper.GetVariables();
      _formulaExpected.FormulaUnit = _formulaCardPage.GetFormulaUnit();
      _formulaExpected.FormulaDefinition = _formulaCardPage.GetFormulaDefinition();
    }

    [Then(@"""([^""]*)"" error should appear below the formula definition text input")]
    public void ThenThisErrorShouldBeMentionedInTheFormulaDefinition(string notificationText)
    {
      Assert.Equal(notificationText, _formulaCardPage.GetFormulaDefinitionError());
    }

    [Given(@"""([^""]*)"" is selected as the formula unit")]
    [When(@"selects ""([^""]*)"" as the formula unit")]
    public void WhenSelectsAsTheFormulaUnit(string unitName)
    {
      _formula.FormulaUnit = unitName;
      _formulaCardPage.SelectAFormulaUnit(unitName);
    }

    [Given(@"the recently added ""([^""]*)"" variable is used in the formula definition")]
    [When(@"uses recently added variable ""([^""]*)"" in the formula definition")]
    public void WhenUsesRecentlyAddedVariableInTheFormulaDefinition(string variableName)
    {
      _formula.FormulaDefinition = variableName;
      _formulaCardPage.DefineTheFormula(variableName);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    [When(@"the cost library admin deletes the recently added variable")]
    public void WhenTheCostLibraryAdminDeletesTheRecentlyVariable()
    {
      _formulasTableHelper.DeleteVariableByIndex(0);
    }

    [Then(@"that variable has to be dropped from the variables card")]
    public void ThenThatVariableHasToBeDroppedFromTheVariablesCard()
    {
      Assert.DoesNotContain(_scenarioContext["variableName"], _variablesCardPage.GetVariableNameList());
    }



  }
}


