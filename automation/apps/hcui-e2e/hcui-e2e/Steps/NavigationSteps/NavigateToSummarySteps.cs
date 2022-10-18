using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToSummarySteps
  {
    private NavigationMenuPage _navigationMenuPage;
    private NavigationHelper _navigationHelper;

    public NavigateToSummarySteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
    }

    [When(@"the estimator clicks on Summary link")]
    public void WhenTheEstimatorClicksOnSummaryLink()
    {
      _navigationMenuPage.ClickSummaryLink();
    }

    [Then(@"summary page is displayed")]
    public void ThenSummaryPageIsDisplayed()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/summary"), _navigationHelper.GetCurrentUrl());
    }
  }
}
