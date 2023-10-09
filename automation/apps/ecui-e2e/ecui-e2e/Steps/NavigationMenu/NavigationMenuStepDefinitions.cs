using ecui_e2e.Helper.NavigationMenu;
using MEP.automation.navigation.Pages;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.LeftNav
{
  [Binding]
  public class NavigationMenuStepDefinitions: BasePageModel
  {
    private NavigationMenuHelper _navigationMenuHelper;
    private ActionsHelper _actionsHelper;

    public NavigationMenuStepDefinitions(WebDriverManager webDriverManager, NavigationMenuHelper navigationMenuHelper, ActionsHelper actionsHelper) : base(webDriverManager)
    {
      _navigationMenuHelper = navigationMenuHelper;
      _actionsHelper = actionsHelper;
    }

    [When(@"the user clicks the cost libraries menu link")]
    public void WhenTheUserClicksTheCostLibrariesMenuLink()
    {
      _navigationMenuHelper.ClickCostLibrariesLink();
    }

    [Then(@"the cost libraries page should appear")]
    public void ThenTheCostLibrariesShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
    }

    [When(@"the user clicks the estimates menu link")]
    public void WhenTheUserClicksTheEstimateMenuLink()
    {
      _navigationMenuHelper.ClickEstimatesLink();
    }

    [Then(@"the estimates page should appear")]
    public void ThenTheEstimateShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
    }

    [When(@"the user clicks the projects menu link")]
    public void WhenTheUserClicksTheProjectMenuLink()
    {
      _navigationMenuHelper.ClickProjectsLink();
    }

    [Then(@"the projects page should appear")]
    public void ThenTheProjectShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }
  }
}
