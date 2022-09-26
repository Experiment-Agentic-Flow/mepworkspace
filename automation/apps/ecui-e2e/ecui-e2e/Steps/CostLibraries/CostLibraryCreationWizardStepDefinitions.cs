using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.Pages.NavigationMenu;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;

using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class CostLibraryCreationWizardStepDefinitions
  {
    private WebDriverManager _webDriverManager;
    private ActionsHelper _actionsHelper;
    private CostLibrariesPage _costLibrariesPage;
    private NavigationMenuPage _navigationMenuPage;
    private ScenarioContext _scenarioContext;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibrariesHelper _costLibrariesHelper;
    private BreadcrumbsPage _breadcrumbsPage;

    public CostLibraryCreationWizardStepDefinitions(WebDriverManager webDriverManager, ActionsHelper actionsHelper, CostLibrariesPage costLibrariesPage, NavigationMenuPage navigationMenuPage, ScenarioContext scenarioContext, CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibrariesHelper costLibrariesHelper, BreadcrumbsPage breadcrumbsPage)
    {
      _webDriverManager = webDriverManager;
      _actionsHelper = actionsHelper;
      _costLibrariesPage = costLibrariesPage;
      _navigationMenuPage = navigationMenuPage;
      _scenarioContext = scenarioContext;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibrariesHelper = costLibrariesHelper;
      _breadcrumbsPage = breadcrumbsPage;
    }

    [Given(@"cost library creation wizard is displayed")]
    public void GivenCostLibraryCreationWizardIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/costs/create")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/costs/create");
      }
    }

    [When(@"the user clicks the create button in the cost library creation wizard")]
    public void WhenUserClicksTheCreateButtonInTheCostLibraryCreationWizard()
    {
      _scenarioContext["costLibraryName"] = _costLibraryCreationWizardPage.GetCostLibraryName();
      _costLibrariesHelper.ClickCreateButtonInTheCLCreationWizard();
    }

    [Then(@"the cost library is created")]
    public void ThenCostLibraryIsCreated()
    {
      Assert.Equal(_scenarioContext["costLibraryName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
  }
}
