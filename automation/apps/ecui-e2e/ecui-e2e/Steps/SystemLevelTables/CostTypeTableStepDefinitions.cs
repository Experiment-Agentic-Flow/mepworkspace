using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using TechTalk.SpecFlow;
using ecui_e2e.Pages.SystemLevelTables;
using ecui_e2e.Pages.Common;
using Xunit;
using MEP.automation.core;
using OpenQA.Selenium;
using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.SystemLevelTables;

namespace ecui_e2e.Steps.SystemLevelTables
{
  [Binding]
  public class CostTypeTableStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private ScenarioContext _scenarioContext;
    private WebDriverManager _webDriverManager;
    private CostTypeTablePage _costTypeTablePage;
    private SpinnerContainerPage _spinnerContainerPage;
    private SnackbarPage _snackbarPage;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private CostTypeTableHelper _costTypeTableHelper;

    public CostTypeTableStepDefinitions(CostTypeTablePage costTypeTablePage, ActionsHelper actionsHelper, ScenarioContext scenarioContext, WebDriverManager webDriverManager, SpinnerContainerPage spinnerContainerPage, SnackbarPage snackbarPage, RandomGeneratorHelper randomGeneratorHelper, CostTypeTableHelper costTypeTableHelper)
    {
      _costTypeTablePage = costTypeTablePage;
      _actionsHelper = actionsHelper;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _spinnerContainerPage = spinnerContainerPage;
      _snackbarPage = snackbarPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _costTypeTableHelper = costTypeTableHelper;
    }

    [Given(@"the user has navigated to the cost type table page")]
    public void GivenTheUserHasNavigatedToTheCostTypeTablePage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable");
        _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      }
    }

    [When(@"the user clicks the \+Add button in cost type table")]
    public void WhenTheUserClicksTheAddButton()
    {
      _costTypeTablePage.ClickAddButton();
    }

    [When(@"types in the cost type name")]
    public void WhenTypesInTheCostTypeName()
    {
      _costTypeTablePage.EnterCostTypeName(_randomGeneratorHelper.RandomString(4));
    }

    [When(@"selects a cost category")]
    public void WhenSelectsACostCategory()
    {
      _costTypeTablePage.SelectCostCategory();
    }

    [Then(@"the snackbar should appear with a ""([^""]*)"" message on it")]
    public void ThenTheSnackbarShouldAppearWithASuccessMessageOnIt(string success)
    {
      Assert.Equal(success, _snackbarPage.GetSnackbarText());
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }

    [When(@"the user clicks the cost type more button")]
    public void WhenTheUserClicksTheCostTypeMoreButton()
    {
      _costTypeTablePage.ClickMoreButtonForLastCostType();
    }

    [When(@"selects Duplicate option from the more menu")]
    public void WhenSelectsDuplicateOptionFromTheMoreMenu()
    {
      _scenarioContext["costTypeName"] = _costTypeTablePage.GetLastCostTypeText();
      _costTypeTablePage.ClickDuplicateOptionForLastCostType();
    }

    [Then(@"the cost type should be duplicated")]
    public void ThenTheCostTypeShouldBeDuplicated()
    {
      Assert.Equal("Copy of " + _scenarioContext["costTypeName"], _costTypeTablePage.GetLastCostTypeText());
    }

    [Given(@"there is at least two cost types")]
    public void GivenThereIsAtLeastTwoCostTypes()
    {
      _costTypeTableHelper.CreateAnotherCostTypeIfThereIsOnlyOne();
    }

    [When(@"selects Delete option from the more menu")]
    public void WhenSelectsDeleteOptionFromTheMoreMenu()
    {
      _scenarioContext["costTypeName"] = _costTypeTablePage.GetLastCostTypeText();
      _costTypeTablePage.ClickDeleteOptionForLastCostType();
      _snackbarPage.WaitForSnackbarToBeVisible();
    }

    [Then(@"the cost type should be deleted")]
    public void ThenTheCostTypeShouldBeDeleted()
    {
      Assert.DoesNotContain(_scenarioContext["costTypeName"], _costTypeTablePage.GetCostTypeList());
    }
  }
}
