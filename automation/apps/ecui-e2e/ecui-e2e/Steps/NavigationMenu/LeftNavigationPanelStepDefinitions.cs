using ecui_e2e.Pages.NavigationMenu;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.LeftNav
{
  [Binding]
  public class LeftNavigationPanelSteps: BasePageModel
  {
    private NavigationMenuPage _navigationMenuPage;
    private ActionsHelper _actionsHelper;

    public LeftNavigationPanelSteps(WebDriverManager webDriverManager, NavigationMenuPage navigationMenuPage, ActionsHelper actionsHelper) : base(webDriverManager)
    {
      _navigationMenuPage = navigationMenuPage;
      _actionsHelper = actionsHelper;
    }

    [When(@"the user clicks the cost libraries menu link")]
    public void WhenTheUserClicksTheCostLibrariesMenuLink()
    {
      _navigationMenuPage.ClickCostLibrariesLink();
    }

    [Then(@"the cost libraries should appear")]
    public void ThenTheCostLibrariesShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
    }

    [When(@"the user clicks the estimate menu link")]
    public void WhenTheUserClicksTheEstimateMenuLink()
    {
      _navigationMenuPage.ClickEstimatesLink();
    }

    [Then(@"the estimate should appear")]
    public void ThenTheEstimateShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimates");
    }

    [When(@"the user clicks the project menu link")]
    public void WhenTheUserClicksTheProjectMenuLink()
    {
      _navigationMenuPage.ClickProjectsLink();
    }

    [Then(@"the project should appear")]
    public void ThenTheProjectShouldAppear()
    {
      string currentUrl = _actionsHelper.GetUrl();
      Assert.Equal(currentUrl, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects");
    }
  }
}
