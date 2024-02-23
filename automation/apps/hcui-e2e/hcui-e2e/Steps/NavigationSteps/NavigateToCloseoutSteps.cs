using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NavigationSteps
{
  [Binding]
  public class NavigateToCloseoutSteps
  {
    private CloseoutHelper _closeoutHelper;
    private CloseoutPage _closeoutPage;
    private EstimateHelper _estimateHelper;
    private EstimatesPage _estimatesPage;
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    private List<EstimateLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CloseoutData.json"));
    private int index = 1;
    public NavigateToCloseoutSteps(NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper, ProjectHelper projectHelper, EstimatesPage estimatesPage, EstimateHelper estimateHelper, CloseoutHelper closeoutHelper, CloseoutPage closeoutPage, WaitHelper waitHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
      _projectHelper = projectHelper;
      _estimatesPage = estimatesPage;
      _estimateHelper = estimateHelper;
      _closeoutHelper = closeoutHelper;
      _closeoutPage = closeoutPage;
      _waitHelper = waitHelper;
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
      _closeoutHelper.NavigateToFinalPricingPage();
    }

    [Then(@"closeout page is displayed")]
    public void ThenCloseoutPageIsDisplayed()
    {
      _navigationMenuPage.ClickLabourLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/labor"), _navigationHelper.GetCurrentUrl());
    }

    [Then(@"deleted item price should not be shown in the Final Pricing page")]
    public void ThenDeletedItemPriceShouldNotBeShownInTheFinalPricingPage()
    {
      _closeoutHelper.NavigateToFinalPricingPage();
      Assert.Equal(closeoutDataList[4].ProjectTotal, _closeoutPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the edited Rental Equipment price")]
    public void ThenFinalPricingPageShowsTheEditedRentalEquipmentPrice()
    {
      _closeoutHelper.NavigateToFinalPricingPage();
      Assert.Equal(closeoutDataList[3].ProjectTotal, _closeoutPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the Rental Equipment details")]
    public void ThenFinalPricingPageShowsTheRentalEquipmentDetails()
    {
      _closeoutHelper.NavigateToFinalPricingPage();
      Assert.Equal(closeoutDataList[1].ProjectTotal, _closeoutPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"navigate back to the Rental Equipment page")]
    public void ThenNavigateBackToTheRentalEquipmentPage()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/rental-equipment"), _navigationHelper.GetCurrentUrl());
      _closeoutPage.IsAddRentalEquipmentButtonVisible();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the footer is updated to show the total price")]
    public void ThenTheFooterIsUpdatedToShowTheTotalPrice()
    {
      Assert.Equal(closeoutDataList[0].EquipCostInFooter, _closeoutPage.ReturnInitialCostInFooter());
      Assert.Equal(closeoutDataList[0].TotalCostInFooter, _closeoutPage.ReturnTotalCostInFooter());
    }

    [Then(@"the footer should show the new edited total price")]
    public void ThenTheFooterShouldShowTheNewEditedTotalPrice()
    {
      Assert.Equal(closeoutDataList[2].EquipCostInFooter, _closeoutPage.ReturnInitialCostInFooter());
      Assert.Equal(closeoutDataList[2].TotalCostInFooter, _closeoutPage.ReturnTotalCostInFooter());
    }

    [Then(@"the item should be deleted from grid with footer price updated")]
    public void ThenTheItemShouldBeDeletedFromGridWithFooterPriceUpdated()
    {
      Assert.Equal(2, _closeoutPage.ReturnNoOfRowsInGrid());
      Assert.Equal(closeoutDataList[4].TotalCostInFooter, _closeoutPage.ReturnTotalCostInFooter());
    }

    [When(@"the estimator adds a new Rental Equipment")]
    public void WhenTheEstimatorAddsANewRentalEquipment()
    {
      _closeoutPage.ClickAddRentalEquipmentButton();
      _closeoutHelper.AddRentalItemData();
      _closeoutPage.ClickTotal();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks on Closeout link")]
    public void WhenTheEstimatorClicksOnCloseoutLink()
    {
      _navigationMenuPage.ClickCloseoutLink();
    }
    [When(@"the estimator clicks the delete icon for an item")]
    public void WhenTheEstimatorClicksTheDeleteIconForAnItem()
    {
      _closeoutPage.ClickAddRentalEquipmentButton();
      _closeoutHelper.AddRentalItemData();
      _closeoutPage.DeleteEquipmentRow();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks view text within the Rental Equipment section")]
    public void WhenTheEstimatorClicksViewTextWithinTheRentalEquipmentSection()
    {
      _closeoutPage.ClickViewlinkinRentalEquipment(0);
    }

    [When(@"the estimator edits an item within the grid")]
    public void WhenTheEstimatorEditsAnItemWithinTheGrid()
    {
      _closeoutPage.ClickAddRentalEquipmentButton();
      _closeoutHelper.AddRentalItemData();
      _closeoutHelper.EditRentalEquipmentData();
      _waitHelper.PowerNap("large");
    }

  }
}
