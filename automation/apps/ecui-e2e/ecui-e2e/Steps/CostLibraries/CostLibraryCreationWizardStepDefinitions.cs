using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class CostLibraryCreationWizardStepDefinitions
  {
    private ActionsHelper _actionsHelper;
    private CostLibrariesPage _costLibrariesPage;
    private NavigationMenuPage _navigationMenuPage;
    private ScenarioContext _scenarioContext;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibraryCreationWizardHelper _costLibraryCreationWizardHelper;
    private BreadcrumbsPage _breadcrumbsPage;

    public CostLibraryCreationWizardStepDefinitions(ActionsHelper actionsHelper, CostLibrariesPage costLibrariesPage, NavigationMenuPage navigationMenuPage, ScenarioContext scenarioContext, CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibraryCreationWizardHelper costLibraryCreationWizardHelper, BreadcrumbsPage breadcrumbsPage)
    {
      _actionsHelper = actionsHelper;
      _costLibrariesPage = costLibrariesPage;
      _navigationMenuPage = navigationMenuPage;
      _scenarioContext = scenarioContext;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibraryCreationWizardHelper = costLibraryCreationWizardHelper;
      _breadcrumbsPage = breadcrumbsPage;
    }

    [Given(@"cost library creation wizard is displayed")]
    public void GivenCostLibraryCreationWizardIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl == ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
      {
        _costLibrariesPage.ClickAddCostLibraryButton();
      }
      else
      {
        if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries/costs/create")
        {
          _navigationMenuPage.ClickCostLibrariesLink();
          _costLibrariesPage.ClickAddCostLibraryButton();
        }
      }
    }

    [When(@"user clicks the Create button in the cost library creation wizard")]
    public void WhenUserClicksTheCreateButtonInTheCostLibraryCreationWizard()
    {
      _scenarioContext["costLibraryName"] = _costLibraryCreationWizardPage.GetCostLibraryName().ToUpper();
      _costLibraryCreationWizardHelper.ClickCreateButton();
    }

    [Then(@"the cost library is created")]
    public void ThenCostLibraryIsCreated()
    {
      Assert.Equal(_scenarioContext["costLibraryName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
  }
}
