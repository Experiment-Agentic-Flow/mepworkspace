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
    private ScenarioContext _scenarioContext;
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
    private string _formulaName;
    private List<string> variableRowInfo;

    public FormulaTableStepDefinitions(ActionsHelper actionsHelper, ScenarioContext scenarioContext, WebDriverManager webDriverManager, FormulasTablePage formulasTablePage, SpinnerContainerPage spinnerContainerPage, RandomGeneratorHelper randomGeneratorHelper, BreadcrumbsPage breadcrumbsPage, EditSystemFormulaPage editSystemFormulaPage, UnitsComboBoxPage unitsComboBoxPage, VariablesCardPage variablesCardPage, FormulaCardPage formulaCardPage, Formula formula, Formula formulaExpected)
    {
      _actionsHelper = actionsHelper;
      _scenarioContext = scenarioContext;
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
    }

    [Given(@"the cost library admin has navigated to the formula table page")]
    public void GivenTheCostLibraryAdminHasNavigatedToTheFormulaTablePage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable");
        _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      }
    }

    [When(@"the cost library admin clicked the \+Add button on the formula table page")]
    public void WhenTheCostLibraryAdminClickedTheAddButtonOnTheFormulaTablePage()
    {
      _formulasTablePage.ClickAddButton();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
    }

    [Then(@"opens the edit system formula page")]
    public void ThenOpensTheEditSystemFormulaPage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Contains(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable/", currentUrl);
    }

    [When(@"the breadcrumb in the edit system formula page is clicked")]
    public void WhenTheBreadcrumbInTheEditSystemFormulaPageIsClicked()
    {
      _formulaName = _editSystemFormulaPage.GetFormulaName();
      _breadcrumbsPage.Click0thBreadcrumb();
      _formulasTablePage.WaitUntilFormulaNameIsVisible();
    }

    [Then(@"a new system formula is added")]
    public void ThenANewSystemFormulaIsAdded()
    {
      Assert.Contains(_formulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"the cost library admin has added a new system formula")]
    public void GivenTheCostLibraryAdminHasAddedANewSystemFormula()
    {
      _formulasTablePage.ClickAddButton();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
      _formulaName = _editSystemFormulaPage.GetFormulaName();
      _breadcrumbsPage.Click0thBreadcrumb();
      _formulasTablePage.WaitUntilFormulaNameIsVisible();
    }

    [Given(@"clicked the formula more button")]
    public void GivenClickedTheFormulaMoreButton()
    {
      _formulasTablePage.ClickSpecifiedMoreButton(_formulaName);
    }

    [When(@"selected the delete option from the formula more menu")]
    public void WhenSelectedTheDeleteOptionFromTheFormulaMoreMenu()
    {
      _formulasTablePage.ClickSpecifiedMoreDelete(_formulaName);
      _formulasTablePage.WaitUntilFormulaRowCountChanges();
    }

    [Then(@"the system formula should be deleted")]
    public void ThenTheSystemFormulaShouldBeDeleted()
    {
      Assert.DoesNotContain(_formulaName, _formulasTablePage.GetListOfFormulas());
    }

    [Given(@"The cost library admin navigated to the system formula page to update")]
    public void GivenTheCostLibraryAdminNavigatedToTheSystemFormulaPageToUpdate()
    {
      _formulasTablePage.ClickAddButton();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
      _formulaName = _editSystemFormulaPage.GetFormulaName();
      _breadcrumbsPage.Click0thBreadcrumb();
      _formulasTablePage.WaitUntilFormulaNameIsVisible();
      _formulasTablePage.ClickSpecifiedMoreButton(_formulaName);
      _formulasTablePage.ClickSpecifiedMoreEdit(_formulaName);
    }

    [Given(@"the admin edit the formula with a ""([^""]*)"" name")]
    public void GivenTheAdminEditTheFormulaWithAName(string expression)
    {
      if (expression == "unique")
      {
        _editSystemFormulaPage.EditFormulaName(_randomGeneratorHelper.RandomString(4));
      }
    }

    [Given(@"The cost library administrator added an variable with the following details")]
    public void GivenTheCostLibraryAdministratorAddedAnVariableWithTheFollowingDetails(Table table)
    {
      var variableInfo = table.CreateInstance<(string variableName, string unit, double minimum, double initial, double maximum)>();
      _variablesCardPage.ClickAddVariableButton();
      _variablesCardPage.EditVariableName(variableInfo.variableName);
      _variablesCardPage.AddANote(_randomGeneratorHelper.RandomString(4));
      _variablesCardPage.ClickUnitSettingsTab();
      _variablesCardPage.SelectAUnit(variableInfo.unit);
      _variablesCardPage.EnterMinimumValue(variableInfo.minimum);
      _variablesCardPage.EnterInitialValue(variableInfo.initial);
      _variablesCardPage.EnterMaximumValue(variableInfo.maximum);

    }

    [Given(@"the following formula information were entered in the formula card")]
    public void GivenTheFollowingFormulaInformationWereEnteredInTheFormulaCard(Table table)
    {
      var formulaInfo = table.CreateInstance<(string unit, string variableName)>();
      _formulaCardPage.SelectAFormulaUnit(formulaInfo.unit);
      _formulaCardPage.AddAFormulaDefinition(formulaInfo.variableName);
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
      variableRowInfo = _variablesCardPage.GetVariableRowValues();
      _formulaExpected.VariableName = variableRowInfo[0];
      _formulaExpected.Unit = variableRowInfo[1];
      _formulaExpected.Minimum = Convert.ToDouble(variableRowInfo[2]);
      _formulaExpected.InitialValue = Convert.ToDouble(variableRowInfo[3]);
      _formulaExpected.Maximum = Convert.ToDouble(variableRowInfo[4]);
      _formulaExpected.FormulaUnit = _formulaCardPage.GetFormulaUnit();
      _formulaExpected.FormulaDefinition = _formulaCardPage.GetFormulaDefinition();
    }

    [Given(@"clicked the variable more button")]
    public void GivenClickedTheVariableMoreButton()
    {
      _variablesCardPage.ClickMoreButtonByIndex(0);
    }

    [Given(@"selected the delete option from the variable more menu")]
    public void GivenSelectedTheDeleteOptionFromTheVariableMoreMenu()
    {
      _variablesCardPage.ClickMoreDeleteByIndex(0);
    }

    [Given(@"clicking the delete button after typing delete into the type delete text input field should delete the variable")]
    public void GivenClickingTheDeleteButtonAfterTypingDeleteIntoTheTypeDeleteTextInputFieldShouldDeleteTheVariable()
    {
      _variablesCardPage.DeleteAUsedVariable();
    }

    [Then(@"""([^""]*)"" this error should be mentioned in the formula definition")]
    public void ThenThisErrorShouldBeMentionedInTheFormulaDefinition(string notification)
    {
      _formulaCardPage.WaitUntilFormulaDefinitionError();
      Assert.Equal(notification, _formulaCardPage.GetFormulaDefinitionError());
    }


  }
}


