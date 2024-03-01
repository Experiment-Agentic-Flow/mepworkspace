using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.Closeout;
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
    private RentalEquipmentPage _rentalEquipmentPage;
    private CommonHelper _commonHelper;

    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper, CommonHelper commonHelper, RentalEquipmentPage rentalEquipmentPage)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator navigates to Closeout Rental Equipment")]
    public void GivenTheEstimatorNavigatesToCloseoutRentalEquipment()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickRentalEquipmentLink();
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
    }

    [Given(@"the estimator navigates to Final Pricing page")]
    public void GivenTheEstimatorNavigatesToFinalPricingPage()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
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
  }
}
