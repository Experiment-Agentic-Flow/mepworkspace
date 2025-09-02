using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Model;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.Pages.WBS;
using hcui_e2e.Steps.CloseoutSteps;
using hcui_e2e.Steps.TakeOffSteps;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TypicalsSteps
{
  [Binding]
  public class TypicalsSteps
  {
    private AuditTrailPage _auditTrailPage;
    private TypicalsHelper _typicalsHelper;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private AssertHelper _assertHelper;
    private Spinners _spinner;
    private TypicalsPage _typicalsPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> typicalsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Typicals.json"));
    private List<EstimateLineItemData> EstimateItemsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"));
    private WaitHelper _waitHelper;
    private CommonHelper _commonHelper;
    private WBSPage _wbsPage;
    private EstimateWBSHelper _estimateWbsHelper;
    private NavigationMenuPage _navigationMenuPage;
    private AuditTrailHelper _auditTrailHelper;
    private BreakdownFactoringHelper _breakdownFactoringHelper;
    string wbsAreaTag,wbsPhaseTag;
    private List<CloseoutLineItemData> closeoutDataList = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/BreakdownFactoring.json"));
    private BreakdownFactoringSteps _breakdownFactoringSteps;
    private NavigationMenuPage _navigationmenupage;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    List<int> index = new List<int> { 0, 1 };
    private EstimateItemsHelper _estimateItemsHelper;
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private FinalPricingPage _finalPricingPage;
    private FinalPricingHelper _finalPricingHelper;
    private List<CloseoutLineItemData> finalPricing = JsonConvert.DeserializeObject<List<CloseoutLineItemData>>(File.ReadAllText(@"TestData/Closeout/FinalPricing.json"));
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private PointCoords[] deletePointCoords = { new(207, 200), new(407, 400), new(950, 600), new(950, 400) };
    private PointCoords[] selectPointCoords1 = { new(207, 200) };
    private PointCoords[] selectPointCoords2 = { new(407, 400) };
    private PointCoords[] selectPointCoords3 = { new(950, 600) };
    private PointCoords[] selectPointCoords4 = { new(950, 400) };
    private int[] xyCoords = { 0, 0, 348, 0 };
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    PointCoords[] xyPointCoords = { new(300, 150) };
    private EstimateLineItemData _countBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;


    public TypicalsSteps(AuditTrailPage auditTrailPage,ScenarioContext scenarioContext, ContentSearchPage contentSearchPage, EditAuditTrail_Steps editAuditTrail_Steps, ProjectHelper projectHelper, AssertHelper assertHelper, Spinners spinner, TypicalsHelper typicalsHelper, TypicalsPage typicalsPage, WaitHelper waitHelper, CommonHelper commonHelper, WBSPage wbsPage, EstimateWBSHelper estimateWbsHelper, NavigationMenuPage navigationMenuPage, AuditTrailHelper auditTrailHelper, BreakdownFactoringHelper breakdownFactoringHelper, BreakdownFactoringSteps breakdownFactoringSteps, SummaryHelper summaryHelper, NavigationMenuPage navigationmenupage, GraphicalTakeOffPage graphicalTakeOffPage, EstimateItemsHelper estimateItemsHelper, GraphicalTakeOffHelper graphicalTakeOffHelper, FinalPricingPage finalPricingPage, FinalPricingHelper finalPricingHelper, CanvasAnnotationHelper canvasAnnotationHelper, GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage, CanvasContextMenuHelper canvasContextMenuHelper, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper)
    {
      _auditTrailPage = auditTrailPage;
      _typicalsHelper = typicalsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _typicalsPage = typicalsPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _commonHelper = commonHelper;
      _wbsPage = wbsPage;
      _estimateWbsHelper = estimateWbsHelper;
      _navigationMenuPage = navigationMenuPage;
      _auditTrailHelper = auditTrailHelper;
      _breakdownFactoringHelper = breakdownFactoringHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      wbsAreaTag = _commonHelper.GenerateRandomValue();
      wbsPhaseTag = _commonHelper.GenerateRandomValue();
      _breakdownFactoringSteps = breakdownFactoringSteps;
      _navigationmenupage = navigationmenupage;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _estimateItemsHelper = estimateItemsHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _finalPricingHelper = finalPricingHelper;
      _finalPricingPage = finalPricingPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;

    }

    [When(@"the estimator select items and open create typical dialog")]
    public void WhenTheEstimatorSelectItemsAndOpenCreateTypicalDialog()
    {
      //_auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.SelectItemsAndOpenCreateTypicalDialog(index);
    }

    [Given(@"the estimator creates typical with name")]
    public void GivenTheEstimatorCreatesTypicalWithName()
    {
      WhenTheEstimatorSelectItemsAndOpenCreateTypicalDialog();
      _typicalsHelper.CreateTypicalOnlyWithName(typicalsDataList[0]);
    }

    [When(@"the estimator select a typical and open edit typical dialog")]
    public void WhenTheEstimatorSelectATypicalAndOpenEditTypicalDialog()
    {
      _typicalsHelper.SelectTypicalAndOpenEditTypicalDialog(0);
    }

    [Then(@"selected items should be displayed correctly in create typical items grid")]
    [Then(@"selected items should be displayed correctly in edit typical items grid")]
    public void ThenSelectedItemsShouldBeDisplayedCorrectlyInCreateTypicalItemsGrid()
    {
      _waitHelper.PowerNap("large");
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 0);
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[1], 1);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes an item from typical item grid")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGrid()
    {
      //_auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.SelectItemsAndOpenCreateTypicalDialog(index);
      _typicalsHelper.DeleteItemFromTypicalItemsGrid(0,1);
    }

    [Then(@"deleted item should not be displayed in typical item grid")]
    public void ThenDeletedItemShouldNotBeDisplayedInTypicalItemGrid()
    {
      _waitHelper.PowerNap("large");
      _typicalsHelper.AssertHelper_TypicalItemGrid(_scenarioRegionIndustry, EstimateItemsDataList[1], 0);
      _typicalsPage.WaitForCancelButtonToBeClickable();
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes an item from typical item grid and creates typical")]
    public void WhenTheEstimatorDeletesAnItemFromTypicalItemGridAndCreatesTypical()
    {
      WhenTheEstimatorDeletesAnItemFromTypicalItemGrid();
      _typicalsHelper.CreateTypicalOnlyWithName(typicalsDataList[0]);
    }

    [Then(@"deleted item should be displayed in audit trail grid")]
    public void ThenDeletedItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, EstimateItemsDataList[0], 1);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator adds company wbs tag and creates an estimate with items in full screen")]
    public void GivenTheEstimatorAddsCompanyWbsTagAndCreatesAnEstimateWithItemsInFullScreen()
    {
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _estimateWbsHelper.AddWBSTag(wbsAreaTag, 0);
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
    }

    [Given(@"the estimator creates a typical")]
    [When(@"the estimator creates a typical")]
    public void WhenTheEstimatorCreatesATypical()
    {
      //_auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.CreateTypical(index, typicalsDataList[0], wbsAreaTag);
    }

    [Then(@"created typical should be displayed in audit trail grid")]
    public void ThenCreatedTypicalShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[0], 0);
    }

    [Then(@"items added to typicals with quantity for company wbs tag doesn't exist in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsWithQuantityForCompanyWbsTagDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
      _commonHelper.SelectMenuFromMyContent("Work Breakdown");
      _wbsPage.ClickAreaCategory();
      _estimateWbsHelper.DeleteWBSTag(wbsAreaTag);
    }

    [Given(@"the estimator creates an estimate with wbs tag and items in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateWithWbsTagAndItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0,wbsAreaTag);
    }

    [Then(@"items added to typicals doesn't exist in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _auditTrailPage.IsAuditTrailLinkDisplayed();
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator creates an estimate with items and typical")]
    public void GivenTheEstimatorCreatesAnEstimateWithItemsAndTypical()
    {
      _commonHelper.CommonStepsToCreateEstimateWithCustomAndLibraryItems();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
      WhenTheEstimatorCreatesATypical();
    }

    [When(@"the estimator adds an item to existing typical")]
    public void WhenTheEstimatorAddsAnItemToExistingTypical()
    {
      _typicalsHelper.AddItemToExistingTypical(1, typicalsDataList[1]);
    }

    [Then(@"typical should be updated in audit trail grid")]
    public void ThenTypicalShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[1], 0);
    }

    [Given(@"the estimator creates a typical in an estimate")]
    public void GivenTheEstimatorCreatesATypicalInAnEstimate()
    {
      GivenTheEstimatorCreatesAnEstimateWithWbsTagAndItemsInFullScreen();
      WhenTheEstimatorCreatesATypical();
    }

    [When(@"the estimator deletes a typical")]
    public void WhenTheEstimatorDeletesATypical()
    {
      _auditTrailHelper.ClickAuditTrailAndWait();
      _auditTrailHelper.DeleteItemsFromAuditTrail(1);
    }

    [Then(@"deleted typical should not be displayed in audit trail grid")]
    public void ThenDeletedTypicalShouldNotBeDisplayedInAuditTrailGrid()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
    }

    [When(@"the estimator edits a typical")]
    public void WhenTheEstimatorEditsATypical()
    {
      List<int> index1 = new List<int> { 0};
      _typicalsHelper.EditTypical(0, index1, typicalsDataList[2], "Area",wbsAreaTag);
    }

    [Then(@"edited typical values should be updated in audit trail grid")]
    public void ThenEditedTypicalValuesShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[2], 0);
    }

    [Then(@"edited typical values should be displayed correct in edit typical dialog")]
    public void ThenEditedTypicalValuesShouldBeDisplayedCorrectInEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialog(typicalsDataList[2], "Area", wbsAreaTag, EstimateItemsDataList[1]);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator sets the quantity of wbs tags to zero")]
    public void WhenTheEstimatorSetsTheQuantityOfWbsTagsToZero()
    {
      List<int> index1 = new List<int> { 0 };
      _typicalsHelper.EditTypical(0, index1, typicalsDataList[3], "Area", wbsAreaTag, false);
    }

    [Then(@"the count and total should be updated in audit trail grid")]
    public void ThenTheCountAndTotalShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[3], 0);
    }

    [Then(@"edited quantity should be displayed correctly in edit typical dialog")]
    public void ThenEditedQuantityShouldBeDisplayedCorrectlyInEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialog(typicalsDataList[3], "Area", wbsAreaTag, EstimateItemsDataList[0]);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator deletes all items from items grid")]
    public void WhenTheEstimatorDeletesAllItemsFromItemsGrid()
    {
      List<int> index1 = new List<int> { 0 ,1};
      _typicalsHelper.EditTypical(0, index1, typicalsDataList[4], "Area", wbsAreaTag);
    }

    [Then(@"the count price labor and total should be updated in audit trail grid")]
    public void ThenTheCountPriceLaborAndTotalShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[4], 0);
    }

    [Then(@"items should be deleted from edit typical dialog")]
    public void ThenItemsShouldBeDeletedFromEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsPage.ClickEditTypicalIcon();
      Assert.True(_typicalsPage.IsNoItemsTextInGridDisplayed());
      _typicalsPage.SelectWBSCategory("Phase");
      _typicalsPage.ClickCancelButton();
    }

    [Given(@"the estimator creates an estimate,different category wbs tags,items and typical in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateDifferentCategoryWbsTagsItemsAndTypicalInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffCustomItemsInFullscreen();
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(wbsAreaTag, 0);
      _navigationMenuPage.ClickEstimateLevelWorkBreakdownLink();
      _estimateWbsHelper.AddWBSTag(wbsPhaseTag, 1);
      _navigationMenuPage.ClickTakeoffLink();
      WhenTheEstimatorCreatesATypical();
    }

    [When(@"the estimator edits a typical assigning quantity to different wbs category tag")]
    public void WhenTheEstimatorEditsATypicalAssigningQuantityToDifferentWbsCategoryTag()
    {
      List<int> index1 = new List<int> { 0};
      _typicalsHelper.EditTypical(0, index1, typicalsDataList[2], "Phase", wbsPhaseTag);
    }

    [Then(@"edited wbs category and quantity should be displayed correctly in edit typical dialog")]
    public void ThenEditedWbsCategoryAndQuantityShouldBeDisplayedCorrectlyInEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialog(typicalsDataList[2], "Phase", wbsPhaseTag, EstimateItemsDataList[1]);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator creates an estimate with wbs,count only length only assembly items in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateWithWbsCountOnlyLengthOnlyAssemblyItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateWithCountOnlyLengthOnlyAssemblyInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
    }

    [When(@"the estimator creates a typical with count only length only assembly items")]
    public void WhenTheEstimatorCreatesATypicalWithCountOnlyLengthOnlyAssemblyItems()
    {
      _auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.CreateTypical(index, typicalsDataList[5], wbsAreaTag);
    }

    [Then(@"created typical with count only length only assembly item should be displayed in audit trail grid")]
    public void ThenCreatedTypicalWithCountOnlyLengthOnlyAssemblyItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[5], 0);
    }

    [Given(@"the estimator creates an estimate with wbs,count only lnc assembly items in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateWithWbsCountOnlyLncAssemblyItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateWithCountOnlyLnCAssemblyInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
    }

    [When(@"the estimator creates a typical with count only lnc assembly items")]
    public void WhenTheEstimatorCreatesATypicalWithCountOnlyLncAssemblyItems()
    {
      //_auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.CreateTypical(index , typicalsDataList[6], wbsAreaTag);
    }

    [Then(@"created typical with count only lnc assembly item should be displayed in audit trail grid")]
    public void ThenCreatedTypicalWithCountOnlyLncAssemblyItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[6], 0);
    }

    [Given(@"the estimator creates an estimate with wbs,length only lnc assembly items in full screen")]
    public void GivenTheEstimatorCreatesAnEstimateWithWbsLengthOnlyLncAssemblyItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateWithLengthOnlyLnCAssemblyInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
    }

    [When(@"the estimator creates a typical with length only lnc assembly items")]
    public void WhenTheEstimatorCreatesATypicalWithLengthOnlyLncAssemblyItems()
    {
      _auditTrailHelper.NavigateToAuditTrailAndWait();
      _typicalsHelper.CreateTypical(index, typicalsDataList[7], wbsAreaTag);
    }

    [Then(@"created typical with length only lnc assembly item should be displayed in audit trail grid")]
    public void ThenCreatedTypicalWithLengthOnlyLncAssemblyItemShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[7], 0);
    }

    [Given(@"the estimator creates a typical with assembly items in full screen")]
    public void GivenTheEstimatorCreatesATypicalWithAssemblyItemsInFullScreen()
    {
      _commonHelper.CommonStepsToCreateEstimateWithAssemblyItemsInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
      WhenTheEstimatorCreatesATypical();
    }

    [When(@"the estimator adds assembly item to existing typical")]
    public void WhenTheEstimatorAddsAssemblyItemToExistingTypical()
    {
      _typicalsHelper.AddItemToExistingTypical(1, typicalsDataList[8]);
    }

    [Then(@"typical added with assembly should be updated in audit trail grid")]
    public void ThenTypicalAddedWithAssemblyShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[8], 0);
    }

    [Given(@"the estimator creates typical with name and wbs category")]
    public void GivenTheEstimatorCreatesTypicalWithNameAndWbsCategory()
    {
      WhenTheEstimatorSelectItemsAndOpenCreateTypicalDialog();
      _typicalsHelper.CreateTypicalWithNameWbsCategory(typicalsDataList[0]);
    }

    [Given(@"the estimator creates a typical with library items in an estimate")]
    public void GivenTheEstimatorCreatesATypicalWithLibraryItemsInAnEstimate()
    {
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffLibraryItemsInFullscreen();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoff(0, wbsAreaTag);
      WhenTheEstimatorCreatesATypical();
    }

    [Then(@"area workbreakdown values should be displayed correctly")]
    public void ThenAreaWorkbreakdownValuesShouldBeDisplayedCorrectly()
    {
      _breakdownFactoringHelper.VerifyCalculatedTotalValuesForAreaBreakdown(wbsAreaTag,closeoutDataList[5]);
    }

    [Then(@"assembly added to typicals doesn't exist in Audit Trail grid")]
    public void ThenAssemblyAddedToTypicalsDoesntExistInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
    }

    [Then(@"area workbreakdown values are displayed correctly")]
    public void ThenAreaWorkbreakdownValuesAreDisplayedCorrectly()
    {
      _breakdownFactoringSteps.WhenTheEstimatorAddsAreaBreakdownInCloseoutBreakdownFactoringPage();
      _breakdownFactoringHelper.VerifyCalculatedTotalValuesForAreaBreakdown(wbsAreaTag, closeoutDataList[6]);
    }

    [Given(@"the estimator creates a graphical estimate with items in multiple page drawings")]
    public void GivenTheEstimatorCreatesAGraphicalEstimateWithItemsInMultiplePageDrawings()
    {
      _commonHelper.CommonStepsToCreateGraphicalEstimateAndTakeoffItemsWithBendsInMultiPageDrawings();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
    }

    [Given(@"the estimator creates a graphical estimate with multiple items in multiple page drawings")]
    public void GivenTheEstimatorCreatesAGraphicalEstimateWithMultipleItemsInMultiplePageDrawings()
    {
      _commonHelper.CommonStepsToCreateGraphicalEstimateAndTakeoffMultipleItemsInMultiPageDrawings();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
    }

    [Given(@"the estimator creates typical with length items and bends")]
    [When(@"the estimator creates typical with length items and bends")]
    public void WhenTheEstimatorCreatesTypicalWithLengthItemsAndBends()
    {
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0,1 };
      List<int> index2 = new List<int> { 3 };
      List<int> index3 = new List<int> { 2, 3,4 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[23], wbsAreaTag);
      _typicalsHelper.CreateTypical(index2, typicalsDataList[24], wbsAreaTag);
      _typicalsHelper.CreateTypical(index3, typicalsDataList[25], wbsAreaTag);
    }

    [Given("the estimator creates typical in graphical takeoff in split window")]
    public void GivenTheEstimatorCreatesTypicalInGraphicalTakeoffInSplitWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0,1 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[23], wbsAreaTag);
    }


    [When(@"the estimator creates typical with multiple items and bends")]
    public void WhenTheEstimatorCreatesTypicalWithMultipleItemsAndBends()
    {
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0, 1 };
      List<int> index2 = new List<int> { 3 };
      List<int> index3 = new List<int> { 2, 3};
      _typicalsHelper.CreateTypical(index1, typicalsDataList[23], wbsAreaTag);
      _typicalsHelper.CreateTypical(index2, typicalsDataList[24], wbsAreaTag);
      _typicalsHelper.CreateTypical(index3, typicalsDataList[25], wbsAreaTag);
    }
    [Then(@"created typicals should be displayed in audit trail grid")]
    public void ThenCreatedTypicalsShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[25], 0, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[24], 1, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[23], 2, typicalGraphical: true);
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

    [Then("the price in audit trail should be updated after changing the values in Summary page")]
    public void ThenThePriceInAuditTrailShouldBeUpdatedAfterChangingTheValuesInSummaryPage()
    {
      _navigationmenupage.ClickTakeoffLink();
      _auditTrailPage.WaitForAuditTrailToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[22], 0);
    }

    [Then("the price in Typical dialog should be updated after changing the values in Summary page")]
    public void ThenThePriceInTypicalDialogShouldBeUpdatedAfterChangingTheValuesInSummaryPage()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
      _typicalsHelper.VerifyUpdatedPriceValuesInEditTypicalDialog(EstimateItemsDataList[13],0);
      _typicalsHelper.VerifyUpdatedPriceValuesInEditTypicalDialog(EstimateItemsDataList[14],1);
      _typicalsPage.WaitForCancelButtonToBeClickable();
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [Then("items added to typicals exist in estimate items grid")]
    public void ThenItemsAddedToTypicalsExistInEstimateItemsGrid()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.VerifyEstimateItemInEstimateItemsGrid(_scenarioRegionIndustry, _lengthBasedCustomItem, 0);
      _estimateItemsHelper.VerifyEstimateItemInEstimateItemsGrid(_scenarioRegionIndustry, _countBasedCustomItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator creates custom items and typical in graphical takeoff")]
    public void GivenTheEstimatorCreatesCustomItemsAndTypicalInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedCustomItem();
      _auditTrailHelper.NavigateToAuditTrailAndWait();
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0, 1 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], wbsAreaTag);
    }

    [Given("the estimator creates custom items and typical in graphical takeoff in split window")]
    public void GivenTheEstimatorCreatesCustomItemsAndTypicalInGraphicalTakeoffInSplitWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToTakeoffACountBasedCustomItem();
      _auditTrailHelper.NavigateToAuditTrailAndWait();
      List<int> index1 = new List<int> { 0, 1 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], wbsAreaTag);
    }

    [When(@"the estimator add items with bends to existing typical")]
    public void WhenTheEstimatorAddItemsWithBendsToExistingTypical()
    {
      List<int> index1 = new List<int> { 3 };
      List<int> index2 = new List<int> { 1, 2 };
      List<int> index3 = new List<int> { 1, 2, 3 };
      _typicalsHelper.AddItemToExistingTypicalInGraphical(index1, typicalsDataList[26]);
      _typicalsHelper.AddItemToExistingTypicalInGraphical(index2, typicalsDataList[26]);
      _typicalsHelper.AddItemToExistingTypicalInGraphical(index3, typicalsDataList[26]);
    }

    [When("the estimator add items without bends to existing typical")]
    public void WhenTheEstimatorAddItemsWithoutBendsToExistingTypical()
    {
      List<int> index1 = new List<int> { 1 };
      _typicalsHelper.AddItemToExistingTypicalInGraphical(index1, typicalsDataList[26]);
    }

    [Then(@"typical details should be updated in audit trail grid after adding items to existing typical")]
    public void ThenTypicalDetailsShouldBeUpdatedInAuditTrailGridAfterAddingItemsToExistingTypical()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[26], 0, typicalGraphical: true);
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

    [Then("edited typical details should be displayed in audit trail grid after editing typical in split window")]
    public void ThenEditedTypicalDetailsShouldBeDisplayedInAuditTrailGridAfterEditingTypicalInSplitWindow()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[36], 0, typicalGraphical: true);
      _projectHelper.DeleteAllProjects();
    }


    [Then("typical details should be updated in audit trail grid after adding items to existing typical in split window")]
    public void ThenTypicalDetailsShouldBeUpdatedInAuditTrailGridAfterAddingItemsToExistingTypicalInSplitWindow()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[35], 0, typicalGraphical: true);
      _projectHelper.DeleteAllProjects();
    }


    [Then("items added to typicals should not be displayed in Audit Trail grid")]
    public void ThenItemsAddedToTypicalsShouldNotBeDisplayedInAuditTrailGrid()
    {
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _auditTrailPage.IsAuditTrailLinkDisplayed();
    }

    [Then("the typicals estimate item values should be updated in Typical dialog")]
    public void ThenTheTypicalsEstimateItemValuesShouldBeUpdatedInTypicalDialog()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsPage.ClickEditTypicalIcon();
      _typicalsPage.WaitForItemsGridToBeVisible();
      _typicalsHelper.VerifyUpdatedPriceValuesInEditTypicalDialog(typicalsDataList[27], 0);
      _typicalsPage.WaitForCancelButtonToBeClickable();
      _typicalsPage.ClickCancelButton();
    }

    [Then("the edited typical estimate item values should be updated in Audit trail grid")]
    public void ThenAndTheEditedTypicalEstimateItemValuesShouldBeUpdatedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[28], 0);
    }

    [When(@"the estimator edits typical with length items and bends")]
    public void WhenTheEstimatorEditsTypicalWithLengthItemsAndBends()
    {
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 1, 2 };
      List<int> index2 = new List<int> { 0 };
      List<int> index3 = new List<int> { 0, 1, 2 };
      _typicalsHelper.EditTypical(0,index1, typicalsDataList[31], "Area", wbsAreaTag);
      _typicalsHelper.EditTypical(1, index2, typicalsDataList[32], "Phase", wbsAreaTag);
      _typicalsHelper.EditTypical(2, index3, typicalsDataList[33], "Phase", wbsAreaTag);
    }

    [When("the estimator edits typical in split window")]
    public void WhenTheEstimatorEditsTypicalInSplitWindow()
    {
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> {1, 2};
      _typicalsHelper.EditTypical(0, index1, typicalsDataList[31], "Area", wbsAreaTag);
    }


    [Then(@"edited typical details should be displayed in audit trail grid")]
    public void ThenEditedTypicalDetailsShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[31], 0, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[32], 1, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[33], 2, typicalGraphical: true);
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"all selected items should be deleted from audit trail")]
    public void ThenAllSelectedItemsShouldBeDeletedFromAuditTrail()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

    [Given("the estimator creates a typical with length item and bends and navigates to Primary Drawing Window")]
    public void GivenTheEstimatorCreatesATypicalWithLengthItemAndBendsAndNavigatesToPrimaryDrawingWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("large");
      List<int> index1 = new List<int> { 0, 1, 2 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[0], "Area 1");
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
    }

    [Then("the typical values should be updated in the audit trail")]
    public void ThenTheTypicalValuesShouldUpdatedInTheAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[34], 0, typicalGraphical: true);
      _projectHelper.DeleteAllProjects();
    }

    [Then("area workbreakdown values and the total labor hours in final pricing should be updated")]
    public void ThenAreaWorkbreakdownValuesAndTheTotalLaborHoursInFinalPricingShouldBeUpdated()
    {
      _breakdownFactoringHelper.VerifyUpdatedValuesForAreaBreakdown(wbsAreaTag, closeoutDataList[7]);
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _finalPricingPage.IsDownloadEstimateButtonVisible();
      _finalPricingHelper.LaborCalculations(finalPricing[12]);
    }

    [Then("area workbreakdown values and the total labor hours in final pricing should be updated after deleting work breakdown")]
    public void ThenAreaWorkbreakdownValuesAndTheTotalLaborHoursInFinalPricingShouldBeUpdatedAfterDeletingWorkBreakdown()
    {
      _breakdownFactoringHelper.VerifyUpdatedValuesAfterDeletingAreaBreakdown(wbsAreaTag, closeoutDataList[8]);
      _navigationMenuPage.ClickCloseoutLink();
      _navigationMenuPage.ClickFinalPricingLink();
      _finalPricingPage.IsDownloadEstimateButtonVisible();
      _finalPricingHelper.LaborCalculations(finalPricing[13]);
    }

    [Given("the estimator selects length item with bends and opens create typical dialog in split window")]
    public void WhenTheEstimatorSelectsLengthItemWithBendsAndOpensCreateTypicalDialogInSplitWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0, 1, 2 };
      _typicalsHelper.SelectItemsAndOpenCreateTypicalDialog(index1);
    }

    [When("the estimator deletes the length item and bends from typical item grid and creates a typical")]
    public void WhenTheEstimatorDeletesTheLengthItemAndBendsFromTypicalItemGridAndCreatesATypical()
    {
      _typicalsHelper.DeleteLengthItemsWithBendsFromCreateTypicalDialogAndCreateATypical(typicalsDataList[1], 1);
    }

    [Then("the deleted length item and bends should be displayed in audit trail grid")]
    public void ThenTheDeletedLengthItemAndBendsShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[37], 3, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[38], 2, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[39], 1, typicalGraphical: true);
    }

    [Then("the typical should be created with zero values and displayed in audit trail grid")]
    public void ThenTheTypicalShouldBeCreatedWithZeroValuesAndDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[40], 0, typicalGraphical: true);
      _projectHelper.DeleteAllProjects();
    }

    [Given("the estimator takeoff mulitiple estimate items and create typical in graphical takeoff in split window")]
    public void GivenTheEstimatorTakeoffMulitipleEstimateItemsAndCreateTypicalInGraphicalTakeoffInSplitWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _estimateWbsHelper.AddWbsTagAndNavigateToTakeoffGraphical(0, wbsAreaTag);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _commonHelper.CommonStepsToTakeoffACountBasedCustomItem();
      _auditTrailHelper.NavigateToAuditTrailAndWait();
      List<int> index1 = new List<int> { 0, 1, 2 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], wbsAreaTag);
    }

    [Then("edited typical details should be displayed in audit trail for count items grid after editing typical in split window")]
    public void ThenEditedTypicalDetailsShouldBeDisplayedInAuditTrailForCountItemsGridAfterEditingTypicalInSplitWindow()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[41], 0, typicalGraphical: true);
      _projectHelper.DeleteAllProjects();
    }

    [Given("the estimator create typical in graphical takeoff in split window")]
    public void GivenTheEstimatorCreateTypicalInGraphicalTakeoffInSplitWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], "Area 1");
    }

    [When("the estimator deletes the count annotation in canvas")]
    public void WhenTheEstimatorDeletesTheCountAnnotationInCanvas()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(207,200);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords1);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[0]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords2);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[1]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords3);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[2]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords4);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[3]);
      _graphicalTakeoffAnnotationPage.ClickPermanentlyDeleteButton();
      _waitHelper.PowerNap("large");
    }


    [Then("the typical values should be updated in the audit trail grid")]
    public void ThenTheTypicalValuesShouldBeUpdatedInTheAuditTrailGrid()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[42], 0, typicalGraphical: true);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
    }

    [When("the estimator deletes the length annotation in canvas")]
    public void WhenTheEstimatorDeletesTheLengthAnnotationInCanvas()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(200, 200);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[0]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords2);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[1]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords3);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[2]);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords4);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords[3]);
      _graphicalTakeoffAnnotationPage.ClickPermanentlyDeleteButton();
    }

    [Then("the item should be deleted from edit typical dialog")]
    public void ThenTheItemShouldBeDeletedFromEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsPage.ClickEditTypicalIcon();
      Assert.True(_typicalsPage.IsNoItemsTextInGridDisplayed());
      _typicalsPage.SelectWBSCategory("Phase");
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When("the estimator updates the count annotation in canvas")]
    public void WhenTheEstimatorUpdatesTheCountAnnotationInCanvas()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(207, 200, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 150, "commit");
      _waitHelper.PowerNap("large");
    }

    [Then("the typical values should be changed in the audit trail grid after updating count annotation")]
    public void ThenTheTypicalValuesShouldBeChangedInTheAuditTrailGridAfterUpdatingCountAnnotation()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[43], 0, typicalGraphical: true);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
    }

    [Then("count item values should be updated in edit typical dialog")]
    public void CountItemValuesShouldBeUpdatedInEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialog(typicalsDataList[43], "Area", "Area 1", typicalsDataList[45]);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

    [When("the estimator updates the length annotation in canvas")]
    public void WhenTheEstimatorUpdatesTheLengthAnnotationInCanvas()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(207, 200, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 150, "commit");
      _waitHelper.PowerNap("large");
    }

    [Then("the typical values should be changed in the audit trail grid after updating length annotation")]
    public void ThenTheTypicalValuesShouldBeChangedInTheAuditTrailGridAfterUpdatingLengthAnnotation()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[44], 0, typicalGraphical: true);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
    }

    [Then("length item values should be updated in edit typical dialog")]
    public void ThenLengthItemValuesShouldBeUpdatedInEditTypicalDialog()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialog(typicalsDataList[44], "Area", "Area 1", typicalsDataList[46]);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }


    [Given("the estimator creates typical with count items in combined window")]
    public void GivenTheEstimatorCreatesTypicalWithCountItemsInCombinedWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItem(_countBasedTradeService.Source, _countBasedTradeService.CatalogNumber);
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("xlarge");
      _graphicalTakeOffPage.MoveSplitGutterIcon();
      List<int> index1 = new List<int> { 0 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], "Area 1");
      _waitHelper.PowerNap("large");
    }

    [When("the estimator updates the count annotation in canvas in combined window")]
    public void WhenTheEstimatorUpdatesTheCountAnnotationInCanvasInCombinedWindow()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(207, 200, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 150, "commit");
      _waitHelper.PowerNap("large");
    }

    [Then("the typical values should be changed in the audit trail grid after updating count annotation in combined window")]
    public void ThenTheTypicalValuesShouldBeChangedInTheAuditTrailGridAfterUpdatingCountAnnotationInCombinedWindow()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[43], 0, typicalGraphical: true);
      _waitHelper.PowerNap("large");

    }

    [Given("the estimator creates typical with length items in combined window")]
    public void GivenTheEstimatorCreatesTypicalWithLengthItemsInCombinedWindow()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeOffPage.MoveSplitGutterIcon();
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemWithBends(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
      _auditTrailPage.ClickAuditTrailLink();
      _waitHelper.PowerNap("xlarge");
      List<int> index1 = new List<int> { 0, 1, 2 };
      _typicalsHelper.CreateTypical(index1, typicalsDataList[26], "Area 1");
      _waitHelper.PowerNap("large");
    }

    [When("the estimator updates the length annotation in canvas in combined window")]
    public void WhenTheEstimatorUpdatesTheLengthAnnotationInCanvasInCombinedWindow()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(200, 200);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(207, 200, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 150, "commit");
      _waitHelper.PowerNap("large");
    }

    [Then("the typical values should be changed in the audit trail grid after updating length annotation in combined window")]
    public void ThenTheTypicalValuesShouldBeChangedInTheAuditTrailGridAfterUpdatingLengthAnnotationInCombinedWindow()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[44], 0, typicalGraphical: true);
      _waitHelper.PowerNap("large");
    }

    [Then("length item values should be updated in edit typical dialog in combined window")]
    public void ThenLengthItemValuesShouldBeUpdatedInEditTypicalDialogInCombinedWindow()
    {
      _auditTrailPage.ClickOnLineItem(0);
      _typicalsPage.WaitUntilEditTypicalIconIsVisible();
      _typicalsHelper.VerifyEditTypicalDialogBasedOnIndex(typicalsDataList[44], "Area", "Area 1", typicalsDataList[46], 0);
      _typicalsPage.ClickCancelButton();
      _projectHelper.DeleteAllProjects();
    }

  }
}
