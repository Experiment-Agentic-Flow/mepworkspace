using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.Estimates;
using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.Estimates;
using MEP.automation.navigation.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.Estimates
{
  [Binding]
  public class EstimateCreationWizardStepDefinitions
  {
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private EstimateCreationWizardHelper _estimateCreationWizardHelper;
    private EstimateCreationWizardPage _estimateCreationWizardPage;
    private ApplicationHeaderPage _applicationHeaderPage;
    private readonly EstimatesPage _estimatesPage;
    private readonly ActionsHelper _actionsHelper;
    private readonly NavigationMenuHelper _navigationMenuHelper;
    private RandomGeneratorHelper _randomGeneratorHelper;

    public EstimateCreationWizardStepDefinitions(WebDriverManager webDriverManager, EstimateCreationWizardHelper estimateCreationWizardHelper, EstimateCreationWizardPage estimateCreationWizardPage, ScenarioContext scenarioContext, ApplicationHeaderPage applicationHeaderPage, EstimatesPage estimatesPage, ActionsHelper actionsHelper, NavigationMenuHelper navigationMenuHelper, RandomGeneratorHelper randomGeneratorHelper)
    {
      _webDriverManager = webDriverManager;
      _estimateCreationWizardPage = estimateCreationWizardPage;
      _estimateCreationWizardHelper = estimateCreationWizardHelper;
      _scenarioContext = scenarioContext;
      _applicationHeaderPage = applicationHeaderPage;
      _estimatesPage = estimatesPage;
      _actionsHelper = actionsHelper;
      _navigationMenuHelper = navigationMenuHelper;
      _randomGeneratorHelper = randomGeneratorHelper;
    }

    [Given(@"the estimate creation wizard is shown")]
    public void GivenEstimateCreationWizardIsOpened()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates/create")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates/create");
      }
    }

    [When(@"the user clicks the Create button in the estimate creation wizard")]
    public void WhenUserClicksTheCreateButton()
    {
      _scenarioContext["estimateName"] = _estimateCreationWizardPage.GetEstimateName().ToUpper();
      _estimateCreationWizardHelper.ClickCreateButton();
    }

    [Then(@"an estimate is created")]
    public void ThenEstimateIsCreated()
    {
      Assert.Equal(_scenarioContext["estimateName"], _applicationHeaderPage.GetHeaderTitle());
    }

    [Given(@"the admin enters a ""([^""]*)"" estimate name")]
    public void GivenTheAdminEntersTheNameOfTheEstimateAsAName_(string unique)
    {
      _estimateCreationWizardPage.EditEstimateName(_randomGeneratorHelper.RandomString(5));
    }

  }
}
