using ecui_e2e.Helper;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using ecui_e2e.Pages.NavigationMenu;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.Estimates
{
  [Binding]
  public class EstimateCreationWizardSteps
  {
    private readonly ScenarioContext _scenarioContext;
    private EstimateCreationWizardHelper _estimateCreationWizardHelper;
    private EstimateCreationWizardPage _estimateCreationWizardPage;
    private ApplicationHeaderPage _applicationHeaderPage;
    private readonly EstimatesHelper _estimatesHelper;
    private readonly ActionsHelper _actionsHelper;
    private readonly NavigationMenuPage _navigationMenuPage;

    public EstimateCreationWizardSteps(EstimateCreationWizardHelper estimateCreationWizardHelper, EstimateCreationWizardPage estimateCreationWizardPage, ScenarioContext scenarioContext, ApplicationHeaderPage applicationHeaderPage, EstimatesHelper estimatesHelper, ActionsHelper actionsHelper, NavigationMenuPage navigationMenuPage)
    {
      _estimateCreationWizardPage = estimateCreationWizardPage;
      _estimateCreationWizardHelper = estimateCreationWizardHelper;
      _scenarioContext = scenarioContext;
      _applicationHeaderPage = applicationHeaderPage;
      _estimatesHelper = estimatesHelper;
      _actionsHelper = actionsHelper;
      _navigationMenuPage = navigationMenuPage;
    }

    [Given(@"estimate creation wizard is displayed")]
    public void GivenEstimateCreationWizardIsOpened()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl == ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates" && currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates/create")
      {
        _estimatesHelper.ClickCreateEstimateButton();
      }
      else if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates" && currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates/create")
      {
        _navigationMenuPage.ClickEstimatesLink();
        _estimatesHelper.ClickCreateEstimateButton();
      }
    }

    [When(@"the user clicks Create button")]
    public void WhenUserClicksCreateButton()
    {
      _scenarioContext["estimateName"] = _estimateCreationWizardPage.GetEstimateName().ToUpper();
      _estimateCreationWizardHelper.ClickCreateButton();
    }

    [Then(@"estimate is created")]
    public void ThenEstimateIsCreated()
    {
      Assert.Equal(_scenarioContext["estimateName"], _applicationHeaderPage.GetHeaderTitle());
    }
  }
}
