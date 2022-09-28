using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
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
    private BreadcrumbsPage _breadcrumbsPage;
    private UnitsComboBoxPage _unitsComboBoxPage;
    private VariablesCardPage _variablesCardPage;
    private FormulaCardPage _formulaCardPage;
    private Formula _formula;
    private Formula _formulaExpected;
    private FormulasTableHelper _formulasTableHelper;
    private string _formulaName;
    private List<string> _variableInfo;
    private ScenarioContext _scenarioContext;

    public FormulaTableStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, FormulasTablePage formulasTablePage, SpinnerContainerPage spinnerContainerPage, RandomGeneratorHelper randomGeneratorHelper, BreadcrumbsPage breadcrumbsPage, EditSystemFormulaPage editSystemFormulaPage, UnitsComboBoxPage unitsComboBoxPage, VariablesCardPage variablesCardPage, FormulaCardPage formulaCardPage, Formula formula, Formula formulaExpected, FormulasTableHelper formulasTableHelper)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _formulasTablePage = formulasTablePage;
      _spinnerContainerPage = spinnerContainerPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _breadcrumbsPage = breadcrumbsPage;
      _editSystemFormulaPage = editSystemFormulaPage;
      _unitsComboBoxPage = unitsComboBoxPage;
      _variablesCardPage = variablesCardPage;
      _formulaCardPage = formulaCardPage;
      _formula = formula;
      _formulaExpected = formulaExpected;
      _formulasTableHelper = formulasTableHelper;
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
      _formulaName = _editSystemFormulaPage.GetFormulaName();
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
      _formulasTableHelper.ClickEditSystemFormulaPageBreadcrumb();
    }

    [Then(@"the formulas table should contain the new system formula")]
    public void ThenTheFormulasTableShouldContainTheNewSystemFormula()
    {
      Assert.Contains(_formulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"a new system formula is added to the formulas table")]
    public void GivenANewSystemFormulaIsAddedToTheFormulasTable()
    {
      _formulasTableHelper.ClickAddButton();
      _formulaName = _editSystemFormulaPage.GetFormulaName();
      _formulasTableHelper.ClickEditSystemFormulaPageBreadcrumb();
    }

    [Given(@"the more button for the system formula is clicked")]
    public void GivenTheMoreButtonForTheSystemFormulaIsClicked()
    {
      _formulasTablePage.ClickMoreButtonByFormulaName(_formulaName);
    }

    [When(@"the cost library admin selects the delete option from the formula more menu")]
    public void WhenTheCostLibraryAdminSelectsTheDeleteOptionFromTheFormulaMoreMenu()
    {
      _formulasTablePage.ClickMoreDeleteByFormulaName(_formulaName);
      _formulasTablePage.WaitUntilFormulaRowCountChanges(0);
    }

    [Then(@"the system formula should be deleted")]
    public void ThenTheSystemFormulaShouldBeDeleted()
    {
      Assert.DoesNotContain(_formulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"edit system formula page is opened")]
    public void GivenEditSystemFormulaPageIsOpened()
    {
      _formulasTableHelper.OpenAFormula();
    }

    [Given(@"formula name is updated with a ""([^""]*)"" value")]
    public void GivenFormulaNameIsUpdatedWithAValue(string expression)
    {
      if (expression == "unique")
      {
        _formula.FormulaName = _randomGeneratorHelper.RandomString(4);
        _editSystemFormulaPage.EditFormulaName(_formula.FormulaName);
      }
    }

    [Given(@"added a variable with the following details")]
    public void GivenAddedAVariableWithTheFollowingDetails(Table table)
    {
      var variableInfo = table.CreateInstance<(string variableName, string unit, double minimum, double initial, double maximum)>();

      _variablesCardPage.AddAnVariable(variableInfo.variableName, variableInfo.unit, variableInfo.minimum, variableInfo.initial, variableInfo.maximum);
    }

    [Given(@"the following formula information were entered in the formula card")]
    public void GivenTheFollowingFormulaInformationWereEnteredInTheFormulaCard(Table table)
    {
      var formulaInfo = table.CreateInstance<(string unit, string variableName)>();
      _formulaCardPage.SelectAFormulaUnit(formulaInfo.unit);
      _formulaCardPage.DefineTheFormula(formulaInfo.variableName);
    }

    [Then(@"the formula must be saved with the changes made")]
    public void ThenTheFormulaMustBeSavedWithTheChangesMade()
    {
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
      GetFormulaHelper();
      Assert.Equal(_formula, _formulaExpected);
    }
    public void GetFormulaHelper()
    {
      _formulaExpected.FormulaName = _editSystemFormulaPage.GetFormulaName();
      _formulaExpected.Variables = _variablesCardPage.GetValuesFromAVariableRow("Length");
      _variablesCardPage.ClickVariableRowByIndex(0);
      _formulaExpected.Note = _variablesCardPage.GetNote();
      _formulaExpected.FormulaUnit = _formulaCardPage.GetFormulaUnit();
      _formulaExpected.FormulaDefinition = _formulaCardPage.GetFormulaDefinition();
    }

    [Given(@"clicked the variable more button")]
    public void GivenClickedTheVariableMoreButton()
    {
      _variablesCardPage.ClickMoreButtonByIndex(0);
    }

    [When(@"the cost library admin selects the delete option from the variable more menu")]
    public void WhenTheCostLibraryAdminSelectsTheDeleteOptionFromTheVariableMoreMenu()
    {
      _variablesCardPage.ClickMoreDeleteByIndex(0);
    }

    [Given(@"clicking the delete button after typing delete into the type delete text input field should delete the variable")]
    public void GivenClickingTheDeleteButtonAfterTypingDeleteIntoTheTypeDeleteTextInputFieldShouldDeleteTheVariable()
    {
      _variablesCardPage.DeleteAVariable(0);
    }

    [Then(@"""([^""]*)"" error should appear below the formula definition text input")]
    public void ThenThisErrorShouldBeMentionedInTheFormulaDefinition(string notification)
    {
      _formulaCardPage.WaitUntilFormulaDefinitionError();
      Assert.Equal(notification, _formulaCardPage.GetFormulaDefinitionError());
    }

    [Given(@"""([^""]*)"" is selected as the formula unit")]
    public void GivenIsSelectedAsTheFormulaUnit(string unitName)
    {
      _formula.FormulaUnit = unitName;
      _formulaCardPage.SelectAFormulaUnit(unitName);
    }

    [Given(@"the newly added ""([^""]*)"" variable is used in the formula definition")]
    public void GivenTheNewlyAddedVariableIsUsedInTheFormulaDefinition(string variableName)
    {
      _formula.FormulaDefinition = variableName;
      _formulaCardPage.DefineTheFormula(_formula.FormulaDefinition);
      _actionsHelper.HitTabKey();
    }

    [When(@"the cost library admin deletes the variable")]
    public void WhenTheCostLibraryAdminDeletesTheVariable()
    {
      _variablesCardPage.DeleteAVariable(0);
    }

    [Then(@"that variable has to be dropped from the variables card")]
    public void ThenThatVariableHasToBeDroppedFromTheVariablesCard()
    {
      Assert.DoesNotContain(_formula.FormulaDefinition, _variablesCardPage.GetVariableNameList());
    }



  }
}


