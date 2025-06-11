using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Microsoft.AspNetCore.Mvc.Razor;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Sdk;

namespace hcui_e2e.Steps.EstimatesSteps;

[Binding]
public class DuplicateEstimateSteps
{
    private CommonHelper _commonHelper;
    private  EstimatesPage _estimatesPage;
    private EstimateHelper _estimateHelper;
    private GeneralExpensesHelper _generalExpensesHelper;
    private GeneralExpensesPage _generalExpensesPage;
    private IndirectLaborHelper _indirectLaborHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private LaborPage _laborPage;
    private RentalEquipmentHelper _rentalEquipmentHelper;
    private RentalEquipmentPage _rentalEquipmentPage;
    private Spinners _spinners;
    private SubContractorsHelper _subContractorsHelper;
    private WaitHelper _waitHelper;
    private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
    private List<CloseoutLineItemData> closeoutRentalEquipmentList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/RentalEquipment.json"));
  private List<CloseoutLineItemData> closeoutGeneralExpensesList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/GeneralExpenses.json"));
  private List<CloseoutLineItemData> closeoutIndirectLaborList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/IndirectLabor.json"));
  private List<CloseoutLineItemData> closeoutSubContractorsList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/SubContractors.json"));
  private int index = 1;

  public DuplicateEstimateSteps(CommonHelper commonHelper,EstimatesPage estimatesPage, EstimateHelper estimateHelper, GeneralExpensesHelper generalExpensesHelper, GeneralExpensesPage generalExpensesPage,IndirectLaborHelper indirectLaborHelper, LaborPage laborPage, NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage, Spinners spinners, SubContractorsHelper subContractorsHelper, WaitHelper waitHelper)
    {
        _commonHelper = commonHelper;
        _estimatesPage = estimatesPage;
        _estimateHelper = estimateHelper;
        _generalExpensesHelper = generalExpensesHelper;
        _generalExpensesPage = generalExpensesPage;
        _indirectLaborHelper = indirectLaborHelper;
        _laborPage = laborPage;
        _navigationMenuPage = navigationMenuPage;
        _projectHelper = projectHelper;
        _rentalEquipmentHelper = rentalEquipmentHelper;
        _rentalEquipmentPage = rentalEquipmentPage;
        _subContractorsHelper = subContractorsHelper;
        _spinners = spinners;
        _waitHelper = waitHelper;
  }

  [Given(@"the estimator adds rental equipment")]
  public void GivenTheEstimatorAddsRentalEquipment()
  {
    _commonHelper.CommonStepsToNavigateToCloseout();
    _navigationMenuPage.ClickRentalEquipmentLink();
    _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
    _rentalEquipmentPage.ClickAddRentalEquipmentButton();
    _rentalEquipmentHelper.AddANewRentalEquipment(closeoutRentalEquipmentList[0]);
    _waitHelper.PowerNap("large");
  }

  [Given(@"the estimator adds general expenses")]
  public void GivenTheEstimatorAddsGeneralExpenses()
  {
    _commonHelper.CommonStepsToNavigateToCloseout();
    _navigationMenuPage.ClickGeneralExpensesLink();
    _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
    _generalExpensesPage.ClickAddGeneralExpensesButton();
    _generalExpensesHelper.AddANewGeneralExpenses(closeoutGeneralExpensesList[0]);
    _waitHelper.PowerNap("large");
  }

  [Given(@"the estimator adds subcontractor group")]
  public void GivenTheEstimatorAddsSubcontractorGroup()
  {
    _commonHelper.CommonStepsToNavigateToCloseout();
    _navigationMenuPage.ClickSubContractorsLink();
    _subContractorsHelper.AddSubContractorsGroup(closeoutSubContractorsList[0]);
    _subContractorsHelper.AddQuote(closeoutSubContractorsList[0]);
    _subContractorsHelper.EnterAndUseQuoteValues(closeoutSubContractorsList[0]);
  }

  [When(@"the estimator duplicates the estimate")]
    public void WhenTheEstimatorDuplicatesTheEstimate()
    {
        _estimatesPage.ClickFirstEstimateDisplayed();
        _estimatesPage.ClickDuplicateEstimateButton();
        _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [Then(@"the details for the duplicated estimate are displayed in all estimates page")]
    public void ThenTheDetailsForTheDuplicatedEstimateAreDisplayedInAllEstimatesPage()
    {
      _estimateHelper.VerifyCreateEstimateRowInAllEstimatesPage(_createEstimateData, 0);
    }

    [Then(@"the details for the duplicated estimate are displayed in edit dialog")]
    public void ThenTheDetailsForTheDuplicatedEstimatAreDisplayedInEditDialog()
    {
       _estimateHelper.VerifyDuplicatedEstimateInEditEstimateDialog(_createEstimateData);
       _projectHelper.DeleteAllProjects();
    }

  [Then(@"the data for Indirect Labor is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForIndirectLaborIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _navigationMenuPage.ClickCloseoutLink();
    _navigationMenuPage.ClickLabourLink();
    _laborPage.ClickIndirectLabor();
    _indirectLaborHelper.VerifyIndirectLaborValues(closeoutIndirectLaborList[2]);
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the data for Rental Equipment is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForRentalEquipmentIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _navigationMenuPage.ClickCloseoutLink();
    _navigationMenuPage.ClickRentalEquipmentLink();
    _rentalEquipmentPage.IsAddRentalEquipmentButtonVisible();
    _rentalEquipmentHelper.VerifyRentalEquipmentsValues(closeoutRentalEquipmentList[0]);
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the data for Subcontractors is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForSubcontractorsIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _navigationMenuPage.ClickCloseoutLink();
    _navigationMenuPage.ClickSubContractorsLink();
    _subContractorsHelper.VerifySubcontractorValues(closeoutSubContractorsList[1]);
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the data for General Expenses is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForGeneralExpensesIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _navigationMenuPage.ClickCloseoutLink();
    _navigationMenuPage.ClickGeneralExpensesLink();
    _generalExpensesPage.IsAddGeneralExpensesButtonVisible();
    _generalExpensesHelper.VerifyGeneralExpensesValues(closeoutGeneralExpensesList[0]);
    _projectHelper.DeleteAllProjects();
  }
}
