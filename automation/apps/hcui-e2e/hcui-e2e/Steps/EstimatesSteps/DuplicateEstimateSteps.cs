using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.DrawingHelper;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.NavigationMenu;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.project.Helper;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.EstimatesSteps;

[Binding]
public class DuplicateEstimateSteps
{
  private AssertHelper _assertHelper;
  private CanvasLayerPage _canvasLayerPage;
  private CanvasSetupHelper _canvasSetupHelper;
  private CommonHelper _commonHelper;
  private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
  private DrawingHelper _drawingHelper;
  private EstimateHelper _estimateHelper;
  private EstimatesPage _estimatesPage;
  private EstimateWBSHelper _estimateWbsHelper;
  private GeneralExpensesHelper _generalExpensesHelper;
  private GeneralExpensesPage _generalExpensesPage;
  private HeaderPage _headerPage;
  private IndirectLaborHelper _indirectLaborHelper;
  private LaborPage _laborPage;
  private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
  private NavigationMenuPage _navigationMenuPage;
  private ProjectHelper _projectHelper;
  private RentalEquipmentHelper _rentalEquipmentHelper;
  private RentalEquipmentPage _rentalEquipmentPage;
  private SettingsStyleHelper _settingsStyleHelper;
  private SettingsStylesPage _settingsStylesPage;
  private Spinners _spinners;
  private SubContractorsHelper _subContractorsHelper;
  private WaitHelper _waitHelper;
  private List<CloseoutLineItemData> closeoutGeneralExpensesList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/GeneralExpenses.json"));
  private List<CloseoutLineItemData> closeoutIndirectLaborList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/IndirectLabor.json"));
  private List<CloseoutLineItemData> closeoutRentalEquipmentList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/RentalEquipment.json"));
  private List<CloseoutLineItemData> closeoutSubContractorsList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/SubContractors.json"));
  private int index = 1;
  private string expectedNumberOfDrawings = "2 Drawings";

  public DuplicateEstimateSteps(AssertHelper assertHelper, CommonHelper commonHelper, DrawingHelper drawingHelper,EstimatesPage estimatesPage, EstimateHelper estimateHelper, EstimateWBSHelper estimateWbsHelper, GeneralExpensesHelper generalExpensesHelper, GeneralExpensesPage generalExpensesPage, HeaderPage headerPage, IndirectLaborHelper indirectLaborHelper, LaborPage laborPage, LeftHandNavigationPanelPage leftHandNavigationPanelPage, NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage, SettingsStyleHelper settingsStyleHelper, SettingsStylesPage settingsStylesPage, Spinners spinners, SubContractorsHelper subContractorsHelper, WaitHelper waitHelper)
  public DuplicateEstimateSteps(AssertHelper assertHelper, CanvasLayerPage canvasLayerPage, CanvasSetupHelper canvasSetupHelper, CommonHelper commonHelper, DrawingHelper drawingHelper,EstimatesPage estimatesPage, EstimateHelper estimateHelper, EstimateWBSHelper estimateWbsHelper, GeneralExpensesHelper generalExpensesHelper, GeneralExpensesPage generalExpensesPage,IndirectLaborHelper indirectLaborHelper, LaborPage laborPage, LeftHandNavigationPanelPage leftHandNavigationPanelPage, NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, RentalEquipmentHelper rentalEquipmentHelper, RentalEquipmentPage rentalEquipmentPage, Spinners spinners, SubContractorsHelper subContractorsHelper, WaitHelper waitHelper)
  {
    _assertHelper = assertHelper;
    _canvasLayerPage = canvasLayerPage;
    _canvasSetupHelper = canvasSetupHelper;
    _commonHelper = commonHelper;
    _drawingHelper = drawingHelper;
    _estimatesPage = estimatesPage;
    _estimateHelper = estimateHelper;
    _estimateWbsHelper = estimateWbsHelper;
    _generalExpensesHelper = generalExpensesHelper;
    _generalExpensesPage = generalExpensesPage;
    _headerPage = headerPage;
    _indirectLaborHelper = indirectLaborHelper;
    _laborPage = laborPage;
    _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    _navigationMenuPage = navigationMenuPage;
    _projectHelper = projectHelper;
    _rentalEquipmentHelper = rentalEquipmentHelper;
    _rentalEquipmentPage = rentalEquipmentPage;
    _subContractorsHelper = subContractorsHelper;
    _settingsStyleHelper = settingsStyleHelper;
    _settingsStylesPage = settingsStylesPage;
    _spinners = spinners;
    _waitHelper = waitHelper;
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

  [Given(@"the estimator navigates to estimate level wbs and selects area category")]
  [When(@"the estimator navigates to estimate level wbs and selects area category")]
  public void GivenTheEstimatorNavigatesToEstimateLevelWbsAndSelectsAreaCategory()
  {
    _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
    _estimateWbsHelper.NavigateToCategory(0);
  }

  [Given(@"the estimator adds new estimate level wbs tag in area category")]
  public void GivenTheEstimatorAddsNewEstimateLevelWbsTagInAreaCategory()
  {
    _estimateWbsHelper.AddWBSTag("Area 2", 0);
  }

  [Given(@"the estimator creates an estimate with multiple drawings")]
  public void GivenTheEstimatorCreatesAnEstimateWithMultipleDrawings()
  {
    _commonHelper.CommonStepsToUploadMultipleDrawingsAndSetScale();
  }

  [Given(@"the estimator creates a new layer with default style")]
  public void GivenTheEstimatorCreatesANewLayerWithDefaultStyle()
  {
    _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
  }

  [Given(@"the estimator has created an estimate with drawing")]
  public void GivenTheEstimatorHasCreatedAnEstimateWithDrawing()
  {
    _commonHelper.CommonStepsTillTakeOffWithDrawings();
    _commonHelper.CommonStepsToUploadASinglePageDrawingAndSetScale();
  }

  [Given(@"the estimator adds a new style")]
  public void GivenTheEstimatorAddsANewStyle()
  {
    _leftHandNavigationPanelPage.ClickSettingsLink();
    _waitHelper.WaitUntilUrlContains("settings");
    _settingsStyleHelper.CreateNewStyleWithParameters(false);
    _headerPage.ClickGoBackLink();
  }

  [When(@"the estimator duplicates the estimate")]
  public void WhenTheEstimatorDuplicatesTheEstimate()
  {
    _estimatesPage.ClickFirstEstimateDisplayed();
    _estimatesPage.ClickDuplicateEstimateButton();
    _waitHelper.PowerNap("large");
    _estimatesPage.ClickDuplicateEstimate();
    _spinners.WaitForBigBlueSpinnerToBeInvisible();
  }

  [When(@"the estimator double click on the duplicated estimate in the grid")]
  public void WhenTheEstimatorDoubleClickOnTheDuplicatedEstimateInTheGrid()
  {
    _estimateHelper.OpenEstimate();
  }

  [Then(@"the details for the duplicated estimate are displayed in edit dialog")]
  public void ThenTheDetailsForTheDuplicatedEstimatAreDisplayedInEditDialog()
  {
    _estimateHelper.VerifyDuplicatedEstimateInEditEstimateDialog(_createEstimateData);
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the details for the duplicated estimate are displayed in all estimates page")]
  public void ThenTheDetailsForTheDuplicatedEstimateAreDisplayedInAllEstimatesPage()
  {
    _estimateHelper.VerifyCreateEstimateRowInAllEstimatesPage(_createEstimateData, 0);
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

  [Then(@"estimate level wbs tag should be added in the area category grid for the duplicated estimate")]
  public void ThenEstimateLevelWbsTagShouldBeAddedInTheAreaCategoryGridForTheDuplicatedEstimate()
  {
    _estimateWbsHelper.AssertTagDisplayedInCategory("Area 2");
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"company level wbs tag should be added in the area category grid for the duplicated estimate")]
  public void ThenCompanyLevelWbsTagShouldBeAddedInTheAreaCategoryGridForTheDuplicatedEstimate()
  {
    _estimateWbsHelper.AssertTagDisplayedInCategory("Area 1");
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the data for drawings is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForDrawingsIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _leftHandNavigationPanelPage.ClickDrawingsLink();
    _assertHelper.AssertNumberOfDrawings(expectedNumberOfDrawings);
    _projectHelper.DeleteAllProjects();
  }

  [Then(@"the data for styles is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForStylesIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _waitHelper.WaitUntilUrlContains("graphical-takeoff");
    _leftHandNavigationPanelPage.ClickSettingsLink();
    _settingsStylesPage.ClickSettingsStyleTab();
    _waitHelper.PowerNap("large");
    _settingsStylesPage.ClickFirstRowInStylesList();
    _settingsStylesPage.ClickEditStyleButton();
    _assertHelper.AssertNewStyleData();
    _waitHelper.PowerNap("large");
    _settingsStylesPage.ClickCancelButtonCreateStyle();
    _headerPage.ClickGoBackLink();
    _waitHelper.WaitUntilUrlContains("graphical-takeoff");
    _projectHelper.DeleteAllProjects();
  }
  [Then(@"the data for layer is displayed correctly in the duplicated estimate")]
  public void ThenTheDataForLayerIsDisplayedCorrectlyInTheDuplicatedEstimate()
  {
    _estimatesPage.DoubleClickFirstEstimateDisplayed();
    _canvasLayerPage.ClickManageLayersRightSidePanelButton();
    Assert.Equal("Default", _canvasLayerPage.ReturnTextFromLayerList(0));
    Assert.Equal("LCN Auto Layer", _canvasLayerPage.ReturnTextFromLayerList(1));
    Assert.Equal("_LCN AUTO STYLE", _canvasLayerPage.ReturnTextFromAssociatedLayerStyle(1));
    _projectHelper.DeleteAllProjects();
  }

}
