using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using System;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToCloseoutSteps
  {
    private NavigationMenuPage _navigationMenuPage;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private WebDriverManager _webDriverManager;

    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, TakeoffOptionsPage takeoffOptionsPage, WebDriverManager webDriverManager)
    {
      _navigationMenuPage = navigationMenuPage;
      _takeoffOptionsPage = takeoffOptionsPage;
      _webDriverManager = webDriverManager;
    }

    [Given(@"the user selects an option to continue without drawing")]
    public void GivenTheUserSelectsAnOptionToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }


    [When(@"the user clicks on Closeout button")]
    public void WhenTheUserClicksOnCloseoutButton()
    {
      Thread.Sleep(5000);
      _navigationMenuPage.ClickCloseoutLink();
    }

    [Then(@"Closeout page is displayed")]
    public void ThenCloseoutPageIsDisplayed()
    {
      _navigationMenuPage.ClickLabourLink();
      Thread.Sleep(5000);
      var env = ConfigurationHelper.EnvironmentConfiguration;
      Assert.Equal(env.BaseUrl + "/estimate-closeout/labor", _webDriverManager.WebDriver.Url);

    }
  }
}
