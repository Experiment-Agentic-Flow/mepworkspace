using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.CloseoutSteps
{
  [Binding]
  public class RentalEquipmentSteps
  {
    private CommonHelper _commonHelper;
    private EstimateHelper _estimateHelper;
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private RentalEquipmentHelper _rentalEquipmentHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    private WaitHelper _waitHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/RentalEquipment.json"));
    private int index = 1;
    private int selectRowIndex = 2;

    public RentalEquipmentSteps(EstimateHelper estimateHelper, ProjectHelper projectHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage, WaitHelper waitHelper, NavigationHelper navigationHelper, NavigationMenuPage navigationMenuPage, CommonHelper commonHelper)
    {
      _projectHelper = projectHelper;
      _rentalEquipmentHelper = rentalEquipmentHelper;
      _estimateHelper = estimateHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
      _waitHelper = waitHelper;
      _navigationHelper = navigationHelper;
      _navigationMenuPage = navigationMenuPage;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator adds a new Rental Equipment in template estimate")]
    public void GivenTheEstimatorAddsANewRentalEquipmentInTemplateEstimate()
    {
      _commonHelper.CommonStepsToCreateProject();
      _estimateHelper.CreateTemplateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickRentalEquipmentLink();
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
      _rentalEquipmentPage.ClickAddRentalEquipmentButton();
      _rentalEquipmentHelper.AddANewRentalEquipment(closeoutDataList[0]);
      _waitHelper.PowerNap("large");
      _estimateHelper.NavigateToEstimates();
    }

    [Then(@"Closeout Rental Equipment details in newly created estimate equal to the original estimate")]
    public void ThenCloseoutRentalEquipmentDetailsInNewlyCreatedEstimateEqualToTheOriginalEstimate()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickRentalEquipmentLink();
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
      _rentalEquipmentHelper.VerifyRentalEquipmentsValues(closeoutDataList[0]);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"deleted item price should not be shown in the Final Pricing page")]
    public void ThenDeletedItemPriceShouldNotBeShownInTheFinalPricingPage()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[4].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the edited Rental Equipment price")]
    public void ThenFinalPricingPageShowsTheEditedRentalEquipmentPrice()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[3].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the Rental Equipment details")]
    public void ThenFinalPricingPageShowsTheRentalEquipmentDetails()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[1].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"navigate back to the Rental Equipment page")]
    public void ThenNavigateBackToTheRentalEquipmentPage()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/rental-equipment"), _navigationHelper.GetCurrentUrl());
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the footer is updated to show the total price")]
    public void ThenTheFooterIsUpdatedToShowTheTotalPrice()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(closeoutDataList[0].EquipCostInFooter, _rentalEquipmentPage.ReturnInitialCostInFooter());
      Assert.Equal(closeoutDataList[0].TotalCostInFooter, _rentalEquipmentPage.ReturnTotalCostInFooter());
    }

    [Then(@"the footer should show the new edited total price")]
    public void ThenTheFooterShouldShowTheNewEditedTotalPrice()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(closeoutDataList[2].EquipCostInFooter, _rentalEquipmentPage.ReturnInitialCostInFooter());
      Assert.Equal(closeoutDataList[2].TotalCostInFooter, _rentalEquipmentPage.ReturnTotalCostInFooter());
    }

    [Then(@"the item should be deleted from grid with footer price updated")]
    public void ThenTheItemShouldBeDeletedFromGridWithFooterPriceUpdated()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(2, _rentalEquipmentPage.ReturnNoOfRowsInGrid());
      Assert.Equal(closeoutDataList[4].TotalCostInFooter, _rentalEquipmentPage.ReturnTotalCostInFooter());
    }

    [When(@"the estimator adds a new Rental Equipment")]
    public void WhenTheEstimatorAddsANewRentalEquipment()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickRentalEquipmentLink();
      _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
      _rentalEquipmentPage.ClickAddRentalEquipmentButton();
      _rentalEquipmentHelper.AddANewRentalEquipment(closeoutDataList[0]);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks the delete icon for a Rental Equipment item")]
    public void WhenTheEstimatorClicksTheDeleteIconForARentalEquipmentItem()
    {
      WhenTheEstimatorAddsANewRentalEquipment();
      _rentalEquipmentPage.DeleteEquipmentRow(selectRowIndex);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks view text within the Rental Equipment section")]
    public void WhenTheEstimatorClicksViewTextWithinTheRentalEquipmentSection()
    {
      _rentalEquipmentPage.ClickViewlinkinRentalEquipment();
    }

    [When(@"the estimator edits an item within the Rental Equipment page")]
    public void WhenTheEstimatorEditsAnItemWithintheRentalEquipmentPage()
    {
      WhenTheEstimatorAddsANewRentalEquipment();
      _rentalEquipmentHelper.EditARentalEquipment(closeoutDataList[2]);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator navigates to Final Pricing page")]
    public void WhenTheEstimatorNavigatesToFinalPricingPage()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
    }
  }
}
