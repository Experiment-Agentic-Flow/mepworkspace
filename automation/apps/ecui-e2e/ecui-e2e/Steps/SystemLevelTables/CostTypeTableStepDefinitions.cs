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

    [Given(@"the cost library admin has navigated to the cost type table page")]
    public void GivenTheUserHasNavigatedToTheCostTypeTablePage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable");
        _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      }
    }

    [Given(@"the cost library admin clicked the \+Add button on the cost type table")]
    public void GivenTheCostLibraryAdminClickedTheAddButtonOnTheCostTypeTable()
    {
      _costTypeTablePage.ClickAddButton();
    }

    [When(@"the admin gives the cost type a ""([^""]*)"" name")]
    public void WhenTheAdminGivesTheCostTypeAName(string expression)
    {
      if (expression == "unique")
      {
        _costTypeTablePage.EnterCostTypeNameForTheUndefinedRow(_randomGeneratorHelper.RandomString(4));
      }
    }

    [When(@"the admin enters the name of the cost type")]
    public void WhenTheAdminEntersTheNameOfTheCostType()
    {
      
    }

    [When(@"selects a cost category")]
    public void WhenSelectsACostCategory()
    {
      _costTypeTablePage.SelectACostCategory();
    }

    [Then(@"""([^""]*)"" notification should appear on the snackbar")]
    public void ThenNotificationShouldAppearOnTheSnackbar(string notification)
    {
      Assert.Equal(notification, _snackbarPage.GetSnackbarText());
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }

    [Given(@"the cost library admin clicked the cost type more button")]
    public void GivenTheCostLibraryAdminClickedTheCostTypeMoreButton()
    {
      _costTypeTablePage.ClickMoreButtonOnTheLastCostTypeRow();
    }

    [When(@"the admin selects Duplicate option from the more menu")]
    public void WhenTheAdminSelectsDuplicateOptionFromTheMoreMenu()
    {
      _scenarioContext["existingCostTypeName"] = _costTypeTablePage.GetCostTypeNameFromTheLastCostTypeRow();
      _costTypeTablePage.SelectDuplicateOptionFromTheMoreMenuOnTheLastCostTypeRow();
    }

    [Then(@"the cost type should be duplicated")]
    public void ThenTheCostTypeShouldBeDuplicated()
    {
      Assert.Equal("Copy of " + _scenarioContext["existingCostTypeName"], _costTypeTablePage.GetCostTypeNameFromTheLastCostTypeRow());
    }

    [Given(@"there is at least two cost types")]
    public void GivenThereIsAtLeastTwoCostTypes()
    {
      _costTypeTableHelper.CreateAnotherCostTypeIfThereIsOnlyOne();
    }

    [When(@"the admin selects Delete option from the more menu")]
    public void WhenTheAdminSelectsDeleteOptionFromTheMoreMenu()
    {
      _scenarioContext["deletedCostTypeName"] = _costTypeTablePage.GetCostTypeNameFromTheLastCostTypeRow();
      _costTypeTablePage.SelectDeleteOptionFromTheMoreMenuOnTheLastCostTypeRow();
      _snackbarPage.WaitForSnackbarToBeVisible();
    }

    [Then(@"the cost type should be deleted")]
    public void ThenTheCostTypeShouldBeDeleted()
    {
      Assert.DoesNotContain(_scenarioContext["deletedCostTypeName"], _costTypeTablePage.GetListOfCostTypes());
    }
  }
}
