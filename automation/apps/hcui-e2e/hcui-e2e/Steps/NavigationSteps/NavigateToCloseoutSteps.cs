using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToCloseoutSteps
  {
    private NavigationMenuPage _navigationMenuPage;
    private NavigationHelper _navigationHelper;

    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
    }

    [When(@"the user clicks on Closeout link")]
    public void WhenTheUserClicksOnCloseoutLink()
    {
      _navigationMenuPage.ClickCloseoutLink();
    }

    [Then(@"closeout page is displayed")]
    public void ThenCloseoutPageIsDisplayed()
    {
      _navigationMenuPage.ClickLabourLink();
      Thread.Sleep(2000);                             //HON-16963
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/labor"),_navigationHelper.GetCurrentUrl());
    }
  }
}
