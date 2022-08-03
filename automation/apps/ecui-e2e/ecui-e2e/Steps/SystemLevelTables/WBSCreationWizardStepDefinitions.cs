using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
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
    private WBSCreationWizardHelper _wbsCreationWizardHelper;
    private BreadcrumbsPage _breadcrumbsPage;

    public WBSCreationWizardStepDefinitions(ActionsHelper actionsHelper, WebDriverManager webDriverManager, SystemLevelTablesMenuPage systemLevelTablesMenuPage, ScenarioContext scenairocontext, WBSCreationWizardPage wbsCreationWizardPage, WBSCreationWizardHelper wbsCreationWizardHelper, BreadcrumbsPage breadcrumbsPage)
    {
      _actionsHelper = actionsHelper;
      _webDriverManager = webDriverManager;
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
      _scenarioContext = scenairocontext;
      _wbsCreationWizardPage = wbsCreationWizardPage;
      _wbsCreationWizardHelper = wbsCreationWizardHelper;
      _breadcrumbsPage = breadcrumbsPage;
    }

    [Given(@"WBS creation wizard is displayed")]
        public void GivenWBSCreationWizardIsDisplayed()
        {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl == ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
      {
        _systemLevelTablesMenuPage.ClickNewTableButton();
        _systemLevelTablesMenuPage.ClickNewTableDropDownListItems();
      }

      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/wbs/create");
      }
    }

        [When(@"the user clicks the Create button")]
        public void WhenTheUserClicksTheCreateButton()
        {
      _scenarioContext["wbsName"] = _wbsCreationWizardPage.GetWBSName().ToUpper();
      _wbsCreationWizardHelper.ClickCreateButton();
    }

        [Then(@"WBS is created")]
        public void ThenWBSIsCreated()
        {
      Assert.Equal(_scenarioContext["wbsName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
  }
}
