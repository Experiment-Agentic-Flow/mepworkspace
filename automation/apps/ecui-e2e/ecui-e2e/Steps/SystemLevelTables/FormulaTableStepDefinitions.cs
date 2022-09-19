using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System;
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
    private SnackbarPage _snackbarPage;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private ApplicationHeaderPage _applicationHeaderPage;
    private BreadcrumbsPage _breadcrumbsPage;
    private UnitsComboBoxPage _unitsComboBoxPage;
    private VariablesCardPage _variablesCardPage;
    private FormulaCardPage _formulaCardPage;
    private string _formulaName;

    public FormulaTableStepDefinitions(ActionsHelper actionsHelper, ScenarioContext scenarioContext, WebDriverManager webDriverManager, FormulasTablePage formulasTablePage, SpinnerContainerPage spinnerContainerPage, SnackbarPage snackbarPage, RandomGeneratorHelper randomGeneratorHelper, ApplicationHeaderPage applicationHeaderPage, BreadcrumbsPage breadcrumbsPage, EditSystemFormulaPage editSystemFormulaPage, UnitsComboBoxPage unitsComboBoxPage, VariablesCardPage variablesCardPage, FormulaCardPage formulaCardPage)
    {
      _actionsHelper = actionsHelper;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _formulasTablePage = formulasTablePage;
      _spinnerContainerPage = spinnerContainerPage;
      _snackbarPage = snackbarPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _applicationHeaderPage = applicationHeaderPage;
      _breadcrumbsPage = breadcrumbsPage;
      _editSystemFormulaPage = editSystemFormulaPage;
      _unitsComboBoxPage = unitsComboBoxPage;
      _variablesCardPage = variablesCardPage;
      _formulaCardPage = formulaCardPage;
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
      _editSystemFormulaPage.WaitUntilFormulaNameTextInputIsVisible();
    }

    [Then(@"opens the edit system formula page")]
    public void ThenOpensTheEditSystemFormulaPage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Contains(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/formulas/formulastable/", currentUrl);
    }

    //  [Given(@"the cost library admin clicked the \+Add button on the formula table page")]
    // public void GivenTheCostLibraryAdminClickedTheAddButtonOnTheFormulaTablePage()
    //  {
    //    throw new PendingStepException();
    //  }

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
      _editSystemFormulaPage.WaitUntilFormulaNameTextInputIsVisible();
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
      _editSystemFormulaPage.WaitUntilFormulaNameTextInputIsVisible();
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
      _unitsComboBoxPage.SelectAUnit(0, variableInfo.unit);
      _variablesCardPage.EnterMinimumValue(variableInfo.minimum);
      _variablesCardPage.EnterInitialValue(variableInfo.initial);
      _variablesCardPage.EnterMaximumValue(variableInfo.maximum);
      Thread.Sleep(4000);
    }

    [Given(@"the following formula information were entered in the formula card")]
    public void GivenTheFollowingFormulaInformationWereEnteredInTheFormulaCard(Table table)
    {
      var formulaInfo = table.CreateInstance<(string unit, string variableName)>();
      _formulaCardPage.SelectAFormulaUnit(formulaInfo.unit);
      _formulaCardPage.AddAFormulaDefinition(formulaInfo.variableName);
      Thread.Sleep(4000);
    }

    [Then(@"the formula must be saved with the changes made")]
    public void ThenTheFormulaMustBeSavedWithTheChangesMade()
    {
      
    }

  }
}
