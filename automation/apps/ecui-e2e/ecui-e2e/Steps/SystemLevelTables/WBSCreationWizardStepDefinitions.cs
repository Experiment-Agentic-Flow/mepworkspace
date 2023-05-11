using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e
{
  [Binding]
  public class WBSCreationWizardStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private WebDriverManager _webDriverManager;
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;
    private ScenarioContext _scenarioContext;
    private WBSCreationWizardPage _wbsCreationWizardPage;
    private WBSHelper _wbsCreationWizardHelper;
    private BreadcrumbsPage _breadcrumbsPage;
    private RandomGeneratorHelper _randomGeneratorHelper;

    public WBSCreationWizardStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, SystemLevelTablesMenuPage systemLevelTablesMenuPage, ScenarioContext scenairocontext, WBSCreationWizardPage wbsCreationWizardPage, WBSHelper wbsCreationWizardHelper, BreadcrumbsPage breadcrumbsPage, RandomGeneratorHelper randomGeneratorHelper)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
      _scenarioContext = scenairocontext;
      _wbsCreationWizardPage = wbsCreationWizardPage;
      _wbsCreationWizardHelper = wbsCreationWizardHelper;
      _breadcrumbsPage = breadcrumbsPage;
      _randomGeneratorHelper = randomGeneratorHelper;
    }

    [Given(@"WBS creation wizard is displayed")]
    public void GivenWBSCreationWizardIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/wbs/create")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/wbs/create");
      }
    }

    [Given(@"the admin enters the name of the WBS as a ""([^""]*)"" name\.")]
    public void GivenTheAdminEntersTheNameOfTheWBSAsAName_(string unique)
    {
      _wbsCreationWizardPage.EditWBSName(_randomGeneratorHelper.RandomString(5));
    }


    [When(@"the user clicks the Create button in the WBS creation wizard")]
    public void WhenTheUserClicksTheCreateButton()
    {
      _scenarioContext["wbsName"] = _wbsCreationWizardPage.GetWBSName();
      _wbsCreationWizardHelper.ClickCreateButton();
    }

    [Then(@"WBS is created")]
    public void ThenWBSIsCreated()
    {
      Assert.Equal(_scenarioContext["wbsName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
  }
}
