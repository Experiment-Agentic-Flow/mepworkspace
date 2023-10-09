using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.navigation.Pages;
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
    private NavigationPanelPage _navigationPanelPage;
    private ScenarioContext _scenarioContext;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibrariesHelper _costLibrariesHelper;
    private BreadcrumbsPage _breadcrumbsPage;
    private RandomGeneratorHelper _randomGeneratorHelper;


    public CostLibraryCreationWizardStepDefinitions(WebDriverManager webDriverManager, ActionsHelper actionsHelper, CostLibrariesPage costLibrariesPage, NavigationPanelPage navigationPanelPage, ScenarioContext scenarioContext, CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibrariesHelper costLibrariesHelper, BreadcrumbsPage breadcrumbsPage, RandomGeneratorHelper randomGeneratorHelper)
    {
      _webDriverManager = webDriverManager;
      _actionsHelper = actionsHelper;
      _costLibrariesPage = costLibrariesPage;
      _navigationPanelPage = navigationPanelPage;
      _scenarioContext = scenarioContext;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibrariesHelper = costLibrariesHelper;
      _breadcrumbsPage = breadcrumbsPage;
      _randomGeneratorHelper = randomGeneratorHelper;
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

    [Given(@"the admin enters a ""([^""]*)"" cost library name")]
    public void GivenTheAdminEntersTheNameOfTheCostLibraryAsAName_(string expression)
    {
      if (expression == "unique")
      {
        _costLibraryCreationWizardPage.EditCostLibraryName(_randomGeneratorHelper.RandomString(5));
      }
    }

  }
}
