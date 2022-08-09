using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using TechTalk.SpecFlow;
using ecui_e2e.Pages.NavigationMenu;
using ecui_e2e.Pages.SystemLevelTables;
using Newtonsoft.Json;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using Xunit;
using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Steps.SystemLevelTables
{
  [Binding]
  public sealed class CostTypeTablePageSteps
  {
    private readonly ActionsHelper _actionsHelper;
    private readonly ScenarioContext _scenarioContext;
    private readonly NavigationMenuPage _navigationMenuPage;
    private SystemLevelTableHelper _systemLevelTableHelper;
    private WebDriverManager _webDriverManager;
    private CostTypeTablePage _costTypeTablePage;
    private SpinnerContainerPage _spinnerContainerPage;

    private CostTypeTableHelper _costTypeTableData = JsonConvert.DeserializeObject<CostTypeTableHelper>(File.ReadAllText(@"TestData/SystemLevelTables/CostTypeTablePage/CostTypeTablePage.json"));

    public CostTypeTablePageSteps(NavigationMenuPage navigationMenuPage, SystemLevelTableHelper systemLevelTableHelper, CostTypeTablePage costTypeTablePage, ActionsHelper actionsHelper, ScenarioContext scenarioContext, WebDriverManager webDriverManager, SpinnerContainerPage spinnerContainerPage)
    {
      _navigationMenuPage = navigationMenuPage;
      _systemLevelTableHelper = systemLevelTableHelper;
      _costTypeTablePage = costTypeTablePage;
      _actionsHelper = actionsHelper;
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _spinnerContainerPage = spinnerContainerPage;
    }

    [Given(@"the user has navigated to the cost type table page")]
    public void GivenTheUserHasNavigatedToTheCostTypeTablePage()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/cost/costtypetable");
      }

    }

    [When(@"the user clicks the \+Add button")]
    public void WhenTheUserClicksTheAddButton()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _costTypeTablePage.ClickAddButton();
    }

    [When(@"types in the cost type name")]
    public void WhenTypesInTheCostTypeName()
    {
      _costTypeTablePage.EnterCostTypeName(_costTypeTablePage.GenerateString());
    }

    [When(@"hits the tab key")]
    public void WhenHitsTheTabKey()
    {
      _costTypeTablePage.PressTabKeyFromCostType();
    }

    [When(@"selects a cost category")]
    public void WhenSelectsACostCategory()
    {
      _costTypeTablePage.SelectCostCategory();
    }

    [Then(@"the snackbar should appear with a success message on it")]
    public void ThenTheSnackbarShouldAppearWithASuccessMessageOnIt()
    {
      _costTypeTablePage.IsSnackbarDisplayed();
      Assert.Equal(_costTypeTableData.SnackBarText["costTypeSuccessfullyAdded"], _costTypeTablePage.GetSnackBarText());
      _costTypeTablePage.WaitUntilSnackBarButtonIsInvisible();
    }

    [When(@"the user clicks the more button")]
    public void WhenTheUserClicksTheMoreButton()
    {
      _costTypeTablePage.ClickMoreButtonForLastCostType();
      _scenarioContext["costTypeName"] = _costTypeTablePage.GetLastCostTypeText();
    }

    [When(@"selects Duplicate option from the more menu")]
    public void WhenSelectsDuplicateOptionFromTheMoreMenu()
    {
      _costTypeTablePage.ClickDuplicateOptionForLastCostType();
    }

    [Then(@"the cost type should be duplicated")]
    public void ThenTheCostTypeShouldBeDuplicated()
    {
      Assert.Equal(_costTypeTableData.CopyOf["copyOf"] + _scenarioContext["costTypeName"], _costTypeTablePage.GetLastCostTypeText());
    }

    [Given(@"there is at least two cost types")]
    public void GivenThereIsAtLeastTwoCostTypes()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _costTypeTablePage.AtleastTwoCostTypeRows();
    }

    [When(@"selects Delete option from the more menu")]
    public void WhenSelectsDeleteOptionFromTheMoreMenu()
    {
      _scenarioContext["costTypeName"] = _costTypeTablePage.GetLastCostTypeText();
      _costTypeTablePage.ClickDeleteOptionForLastCostType();
    }

    [Then(@"the cost type should be deleted")]
    public void ThenTheCostTypeShouldBeDeleted()
    {
      Assert.DoesNotContain(_scenarioContext["costTypeName"], _costTypeTablePage.GetCostTypeList());
    }

    [Then(@"the snackbar should appear with a delete message on it")]
    public void ThenTheSnackbarShouldAppearWithADeleteMessageOnIt()
    {
      _costTypeTablePage.IsSnackbarDisplayed();
      Assert.Equal(_costTypeTableData.SnackBarText["costTypeSuccessfullyDeleted"], _costTypeTablePage.GetSnackBarText());
      _costTypeTablePage.WaitUntilSnackBarButtonIsInvisible();
    }
  }
}
