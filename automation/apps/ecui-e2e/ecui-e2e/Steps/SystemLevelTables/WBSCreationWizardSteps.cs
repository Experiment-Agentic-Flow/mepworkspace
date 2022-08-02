using ecui_e2e.Helper;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.NavigationMenu;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.SystemLevelTables
{
  [Binding]
  public class WBSCreationWizardSteps
  {
    private readonly ScenarioContext _scenarioContext;
    private SystemLevelTablesHelper _systemLevelTablesHelper;
    private WBSCreationWizardHelper _wBSCreationWizardHelper;
    private WBSCreationWizardPage _wBSCreationWizardPage;
    private ApplicationHeaderPage _applicationHeaderPage;
    private readonly ActionsHelper _actionsHelper;
    private readonly NavigationMenuPage _navigationMenuPage;
    private BreadcrumbsPage _breadcrumbsPage;

    public WBSCreationWizardSteps(ScenarioContext scenarioContext, SystemLevelTablesHelper systemLevelTablesHelper, WBSCreationWizardHelper wBSCreationWizardHelper, WBSCreationWizardPage wBSCreationWizardPage, ApplicationHeaderPage applicationHeaderPage,ActionsHelper actionsHelper, NavigationMenuPage navigationMenuPage, BreadcrumbsPage breadcrumbsPage)
    {
      _scenarioContext = scenarioContext;
      _systemLevelTablesHelper = systemLevelTablesHelper;
      _wBSCreationWizardHelper = wBSCreationWizardHelper;
      _wBSCreationWizardPage = wBSCreationWizardPage;
      _applicationHeaderPage = applicationHeaderPage;
      _actionsHelper = actionsHelper;
      _navigationMenuPage = navigationMenuPage;
      _breadcrumbsPage = breadcrumbsPage;
    }

    [Given(@"wbs creation wizard is displayed")]
    public void GivenWbsCreationWizardIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl == ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
      {
        _systemLevelTablesHelper.ClickCreateWBSButton();
      }
      else if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/wbs/create")
      {
        _navigationMenuPage.ClickCostLibrariesLink();
        _systemLevelTablesHelper.ClickCreateWBSButton();
      }
    }

    [When(@"the user clicks the create button")]
    public void WhenTheUserClicksTheCreateButton()
    {
      _scenarioContext["wbsName"] = _wBSCreationWizardPage.GetWBSName().ToUpper();
      _wBSCreationWizardHelper.ClickCreateButton();
    }

    [Then(@"wbs is created")]
    public void ThenWbsIsCreated()
    {
      Assert.Equal(_scenarioContext["wbsName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
  }
}
