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
  public class GeneralExpensesSteps
  {
    private CommonHelper _commonHelper;
    private EstimateHelper _estimateHelper;
    private NavigationHelper _navigationHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    private GeneralExpensesHelper _generalExpensesHelper;
    private GeneralExpensesPage _generalExpensesPage;
    private WaitHelper _waitHelper;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/GeneralExpenses.json"));
    private int index = 1;
    private int selectRowIndex = 2;

    public GeneralExpensesSteps(EstimateHelper estimateHelper, ProjectHelper projectHelper, RentalEquipmentPage rentalEquipmentPage, WaitHelper waitHelper, NavigationHelper navigationHelper, NavigationMenuPage navigationMenuPage, CommonHelper commonHelper, GeneralExpensesHelper generalExpensesHelper, GeneralExpensesPage generalExpensesPage)
    {
      _projectHelper = projectHelper;
      _estimateHelper = estimateHelper;
      _rentalEquipmentPage = rentalEquipmentPage;
      _generalExpensesHelper = generalExpensesHelper;
      _generalExpensesPage = generalExpensesPage;
      _waitHelper = waitHelper;
      _navigationHelper = navigationHelper;
      _navigationMenuPage = navigationMenuPage;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator adds a new General Expenses in template estimate")]
    public void GivenTheEstimatorAddsANewGeneralExpensesInTemplateEstimate()
    {
      _commonHelper.CommonStepsToCreateProject();
      _estimateHelper.CreateTemplateEstimate();
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickGeneralExpensesLink();
      _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
      _generalExpensesPage.ClickAddGeneralExpensesButton();
      _generalExpensesHelper.AddANewGeneralExpenses(closeoutDataList[0]);
      _waitHelper.PowerNap("large");
      _estimateHelper.NavigateToEstimates();
    }

    [Then(@"Closeout General Expenses details in newly created estimate equal to the original estimate")]
    public void ThenCloseoutGeneralExpensesDetailsInNewlyCreatedEstimateEqualToTheOriginalEstimate()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickGeneralExpensesLink();
      _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
      _generalExpensesHelper.VerifyGeneralExpensesValues(closeoutDataList[0]);
      _projectHelper.DeleteAllProjects();
    }
    [Then(@"general expenses deleted item price should not be shown in the Final Pricing page")]
    public void ThenGeneralExpensesDeletedItemPriceShouldNotBeShownInTheFinalPricingPage()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[4].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the edited general expenses price")]
    public void ThenFinalPricingPageShowsTheEditedGeneralExpensesPrice()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[3].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Final Pricing page shows the general expenses details")]
    public void ThenFinalPricingPageShowsTheGeneralExpensesDetails()
    {
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _rentalEquipmentPage.IsDownloadEstimateButtonVisible();
      Assert.Equal(closeoutDataList[1].ProjectTotal, _rentalEquipmentPage.ReturnProjectTotal(index));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"navigate back to the general expenses page")]
    public void ThenNavigateBackToTheGeneralExpensesPage()
    {
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/general-expenses"), _navigationHelper.GetCurrentUrl());
      _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the general expenses footer is updated to show the total price")]
    public void ThenTheGeneralExpensesFooterIsUpdatedToShowTheTotalPrice()
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(closeoutDataList[0].InitialCostInFooter, _generalExpensesPage.ReturnInitialGeneralExpensesCostInFooter());
      Assert.Equal(closeoutDataList[0].TotalCostInFooter, _generalExpensesPage.ReturnGeneralExpensesTotalCostInFooter());
    }

    [Then(@"the general expenses footer should show the new edited total price")]
    public void ThenTheGeneralExpensesFooterShouldShowTheNewEditedTotalPrice()
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(closeoutDataList[2].InitialCostInFooter, _generalExpensesPage.ReturnInitialGeneralExpensesCostInFooter());
      Assert.Equal(closeoutDataList[2].TotalCostInFooter, _generalExpensesPage.ReturnGeneralExpensesTotalCostInFooter());
    }

    [Then(@"the general expenses item should be deleted from grid with footer price updated")]
    public void ThenTheGeneralExpensesItemShouldBeDeletedFromGridWithFooterPriceUpdated()
    {
      _waitHelper.PowerNap("medium");
      Assert.Equal(2, _generalExpensesPage.ReturnNoOfRowsInGrid());
      Assert.Equal(closeoutDataList[4].TotalCostInFooter, _generalExpensesPage.ReturnGeneralExpensesTotalCostInFooter());
    }

    [When(@"the estimator adds a new general expenses")]
    public void WhenTheEstimatorAddsANewGeneralExpenses()
    {
      _commonHelper.CommonStepsToNavigateToCloseout();
      _navigationMenuPage.ClickGeneralExpensesLink();
      _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
      _generalExpensesPage.ClickAddGeneralExpensesButton();
      _generalExpensesHelper.AddANewGeneralExpenses(closeoutDataList[0]);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks the delete icon for a general expenses item")]
    public void WhenTheEstimatorClicksTheDeleteIconForAGeneralExpensesItem()
    {
      WhenTheEstimatorAddsANewGeneralExpenses();
      _generalExpensesPage.DeleteGeneralExpensesRow(selectRowIndex);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator clicks view text within the general expenses section")]
    public void WhenTheEstimatorClicksViewTextWithinTheGeneralExpensesSection()
    {
      _generalExpensesPage.ClickViewlinkinGeneralExpenses();
    }

    [When(@"the estimator edits an item within the general expenses page")]
    public void WhenTheEstimatorEditsAnItemWithintheGeneralExpensesPage()
    {
      WhenTheEstimatorAddsANewGeneralExpenses();
      _generalExpensesHelper.EditAGeneralExpenses(closeoutDataList[2]);
      _waitHelper.PowerNap("large");
    }
  }
}
