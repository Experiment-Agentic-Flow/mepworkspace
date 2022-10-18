using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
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

    [When(@"the estimator clicks on Closeout link")]
    public void WhenTheEstimatorClicksOnCloseoutLink()
    {
      _navigationMenuPage.ClickCloseoutLink();
    }

    [Then(@"closeout page is displayed")]
    public void ThenCloseoutPageIsDisplayed()
    {
      _navigationMenuPage.ClickLabourLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/labor"),_navigationHelper.GetCurrentUrl());
    }
  }
}
