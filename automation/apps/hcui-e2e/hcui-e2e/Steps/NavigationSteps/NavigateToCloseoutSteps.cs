using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToCloseoutSteps
  {
    private RentalEquipmentHelper _rentalEquipmentHelper;
    private EstimateHelper _estimateHelper;
    private EstimatesPage _estimatesPage;
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper, ProjectHelper projectHelper, EstimatesPage estimatesPage, EstimateHelper estimateHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
      _projectHelper = projectHelper;
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _rentalEquipmentHelper = rentalEquipmentHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
    }

    [Given(@"the estimator navigates to Closeout Rental Equipment")]
    public void GivenTheEstimatorNavigatesToCloseoutRentalEquipment()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickRentalEquipmentLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/rental-equipment"), _navigationHelper.GetCurrentUrl());
    }

    [Given(@"the estimator navigates to Final Pricing page")]
    public void WhenTheEstimatorNavigatesToFinalPricingPage()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
      _rentalEquipmentHelper.NavigateToFinalPricingPage();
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
