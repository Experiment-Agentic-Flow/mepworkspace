using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToCloseoutSteps
  {
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;

    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
    }

    [Then(@"closeout page is displayed")]
    public void ThenCloseoutPageIsDisplayed()
    {
      _navigationMenuPage.ClickLabourLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/labor"), _navigationHelper.GetCurrentUrl());
    }

    [When(@"the estimator clicks on Closeout link")]
    public void WhenTheEstimatorClicksOnCloseoutLink()
    {
      _navigationMenuPage.ClickCloseoutLink();
    }

    [Given(@"the estimator clicks on Closeout link")]
    public void GivenTheEstimatorClicksOnCloseoutLink()
    {
      WhenTheEstimatorClicksOnCloseoutLink();
    }

  }
}
