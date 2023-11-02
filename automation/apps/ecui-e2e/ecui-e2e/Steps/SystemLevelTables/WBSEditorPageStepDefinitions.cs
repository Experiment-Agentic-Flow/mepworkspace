using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core;
using System;
using TechTalk.SpecFlow;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.SystemLevelTables;
using ecui_e2e.Helper.Common;
using Xunit;
using System.Linq.Expressions;
using Shouldly;
using ecui_e2e.Pages.Common;
using System.Reflection;
using OpenQA.Selenium;

namespace ecui_e2e.Steps.SystemLevelTables
{
  [Binding]
  public class WBSEditorPageStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private WBSHelper _wbsHelper;
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private ScenarioContext _scenarioContext;
    private WBSType _wbsType;
    //private WorkBreakdown _workBreakdown;
    private WBSEditorPage _wbsEditorPage;
    private WaitHelper _waitHelper;
    private SnackbarPage _snackbarPage;

    public WBSEditorPageStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, WBSHelper wbsHelper, SystemLevelTablesMenuPage systemLevelTablesMenuPage, RandomGeneratorHelper randomGeneratorHelper, ScenarioContext scenarioContext, WBSType wbsType, WBSEditorPage wbsEditorPage, WaitHelper waitHelper, SnackbarPage snackbarPage, WorkBreakdown workBreakdown)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _wbsHelper = wbsHelper;
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _scenarioContext = scenarioContext;
      _wbsType = wbsType;
      _wbsEditorPage = wbsEditorPage;
      _waitHelper = waitHelper;
      _snackbarPage = snackbarPage;
      //_workBreakdown = workBreakdown;
    }

    [Given(@"cost libraries page is displayed")]
    public void GivenCostLibrariesPageIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
      }
    }

    [Given(@"a (.*)-level WBS has been created by the cost library admin")]
    [When(@"the cost library admin creates a (.*)-level WBS")]
    public void WhenTheCostLibraryAdminCreatesA_LevelWBS(int noOfHierarchyLevels)
    {
      _wbsHelper.CreateWBS(noOfHierarchyLevels);
    }

    [Then(@"the number of hierarchy levels applied during the creation of WBS should match the number shown on the WBS editor page")]
    public void ThenTheNumberOfHierarchyLevelsAppliedDuringTheCreationOfWBSShouldMatchTheNumberShownOnTheWBSEditorPage()
    {
      Assert.Equal(_wbsType.HierarchyLevels, _wbsEditorPage.GetNoOfHierarchyLevelsApplied());
    }

    [Then(@"the settings panel should show the WBS levels names that were specified during the creation of WBS")]
    public void ThenTheSettingsPanelShouldShowTheWBSLevelsNamesThatWereSpecifiedDuringTheCreationOfWBS()
    {
      _wbsEditorPage.OpenSettingsPanel();
      Assert.Equal(_wbsType.WBSTypeNames, _wbsEditorPage.GetWBSLevelNames());
    }

    [Given(@"the cost library admin has navigated to an existing system WBS's editor page")]
    public void GivenTheCostLibraryAdminHasNavigatedToAnExistingSystemWBSsEditorPage()
    {
      _systemLevelTablesMenuPage.ExpandWBSMenu();
      int wbsCount = _systemLevelTablesMenuPage.GetCountOfSystemWBSes();
      if (wbsCount > 1)
      {
        _wbsHelper.ClickWBSRecordByIndex(1);
      }
      else
      {
        _wbsHelper.CreateWBS(2);
      }
    }

    [When(@"the admin clicks the Add Level button")]
    [Given(@"clicked the Add Level button")]
    public void GivenClickedTheAddLevelButton()
    {
      _scenarioContext["wbsItemRowsCountBeforeClickingAddLevelButton"] = _wbsEditorPage.GetCountOfVisibleWBSItemRows();
      _wbsEditorPage.ClickAddLevel1Button();
    }

    [When(@"the cost library admin enters a ""([^""]*)"" WBS item code")]
    public void WhenTheCostLibraryAdminEntersAWBSItemCode(string expression)
    {
      if (expression == "unique")
      {
        _wbsEditorPage.EnterWBSItemCode(_randomGeneratorHelper.RandomString(5));
      }
    }

    [When(@"the cost library admin enters a ""([^""]*)"" WBS item description")]
    public void WhenTheCostLibraryAdminEntersAWBSItemDescription(string expression)
    {
      if (expression == "unique")
      {
        _wbsEditorPage.EnterWBSItemDescription(_randomGeneratorHelper.RandomString(5));
      }
    }

    [Then(@"the new WBS item row should be added")]
    public void ThenTheNewWBSItemRowShouldBeAdded()
    {
      int countBeforeClickingAdd = Convert.ToInt32(_scenarioContext["wbsItemRowsCountBeforeClickingAddLevelButton"]);
      int countAfterClickingAdd = _wbsEditorPage.GetCountOfVisibleWBSItemRows();
      countAfterClickingAdd.ShouldBe(countBeforeClickingAdd + 1);
    }

    [Given(@"the first level of WBS hierarchy is defined")]
    public void GivenTheFirstLevelOfWBSHierarchyIsDefined()
    {
      _wbsEditorPage.ClickAddLevel1Button();
      _wbsEditorPage.ClickWBSItemCodeFieldByIndex(0);
      _wbsEditorPage.EnterWBSItemCode(_randomGeneratorHelper.RandomString(5));
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }

    [When(@"the cost library admin clicks the add child level button")]
    public void WhenTheCostLibraryAdminClicksTheAddChildLevelButton()
    {
      _scenarioContext["wbsItemRowsCountBeforeClickingAddLevelButton"] = _wbsEditorPage.GetCountOfVisibleWBSItemRows();
      _wbsEditorPage.ClickAddChildLevelButtonLocatedAtTheLastIndex();
    }
  }
}
