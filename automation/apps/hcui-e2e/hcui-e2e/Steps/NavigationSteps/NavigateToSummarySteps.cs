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
  public class NavigateToSummarySteps
  {
    private NavigationMenuPage _navigationMenuPage;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private WebDriverManager _webDriverManager;

    public NavigateToSummarySteps(NavigationMenuPage navigationMenuPage, TakeoffOptionsPage takeoffOptionsPage, WebDriverManager webDriverManager)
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

    [When(@"the user clicks on Summary button")]
    public void WhenTheUserClicksOnSummaryButton()
    {
      Thread.Sleep(5000);
      _navigationMenuPage.ClickSummaryLink();
    }

    [Then(@"Summary page is displayed")]
    public void ThenSummaryPageIsDisplayed()
    {
      Thread.Sleep(5000);
      var env = ConfigurationHelper.EnvironmentConfiguration;
      Assert.Equal(env.BaseUrl + "/summary", _webDriverManager.WebDriver.Url);
    }
  }
}
