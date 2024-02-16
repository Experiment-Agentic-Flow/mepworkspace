using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemPage _customItemPage;
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _customItemWithEmptySize = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[8];
    private EstimateLineItemData _customLengthItemEmtpyLabor = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[7];
    private EstimateLineItemData _customLengthItemEmtpyPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[6];
    private EstimateLineItemData _editCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[2];
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _reTakeoffCountBasedCustomItemAsCountBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[0];
    private EstimateLineItemData _reTakeoffCountBasedCustomItemAsLengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[2];
    private EstimateLineItemData _reTakeoffLengthBasedCustomItemAsCountBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[3];
    private EstimateLineItemData _reTakeoffLengthBasedCustomItemAsLengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/RetakeoffCustomItemsData.json"))[1];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;
    private EstimateItemsHelper _estimateItemsHelper;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TakeoffPage _takeoffPage;

    public CustomItemSteps(
      AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, ScenarioContext scenarioContext, CommonHelper commonHelper,
      AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage, CustomItemPage customItemPage,
      CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, ProjectHelper projectHelper,
      Spinners spinner, TakeoffOptionsPage takeoffOptionsPage, TakeoffPage takeoffPage, EstimateItemsHelper estimateItemsHelper
      )
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
      _estimateItemsHelper = estimateItemsHelper;
      _takeoffOptionsPage = takeoffOptionsPage;
      _takeoffPage = takeoffPage;
    }

    [Given(@"the estimator creates a custom item")]
    public void GivenTheEstimatorCreatesACustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    [Given(@"the estimator creates a custom item with empty labor")]
    public void GivenTheEstimatorCreatesACustomItemWithEmptyLabor()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _customLengthItemEmtpyLabor);
    }

    [Given(@"the estimator creates a custom item with empty price")]
    public void GivenTheEstimatorCreatesACustomItemWithEmptyPrice()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _customLengthItemEmtpyPrice);
    }

    [Given(@"the estimator creates and commits a count based Custom item")]
    public void GivenTheEstimatorCreatesAndCommitsACountBasedCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    [Given(@"the estimator creates and commits a empty size Custom item")]
    public void GivenTheEstimatorCreatesAndCommitsAEmptySizeCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _customItemWithEmptySize);
    }

    [Given(@"the estimator creates and commits a length based Custom item")]
    public void GivenTheEstimatorCreatesAndCommitsALengthBasedCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _lengthBasedCustomItem);
    }

    [Given(@"the estimator has selected to continue without drawing")]
    public void GivenTheEstimatorHasSelectedToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.WaitForPageLoad();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _takeoffPage.WaitForURLToContainEstimateTakeoff();
    }

    [Given(@"the estimator retakeoff count based custom item as count based custom item")]
    public void GivenTheEstimatorRetakeoffCountBasedCustomItemAsCountBasedCustomItem()
    {
      _estimateItemsHelper.RetakeoffEstimateItem(2, _reTakeoffCountBasedCustomItemAsCountBased.ItemDescription, _reTakeoffCountBasedCustomItemAsCountBased.MeasureType, _reTakeoffCountBasedCustomItemAsCountBased.Quantity);
    }

    [Given(@"the estimator retakeoff count based custom item as length based custom item")]
    public void GivenTheEstimatorRetakeoffCountBasedCustomItemAsLengthBasedCustomItem()
    {
      _estimateItemsHelper.RetakeoffEstimateItem(2, _reTakeoffCountBasedCustomItemAsLengthBased.ItemDescription, _reTakeoffCountBasedCustomItemAsLengthBased.MeasureType, _reTakeoffCountBasedCustomItemAsLengthBased.Quantity);
    }

    [Given(@"the estimator retakeoff count based custom item at index (.*) as count based custom item")]
    public void GivenTheEstimatorRetakeoffCountBasedCustomItemAtIndexAsCountBasedCustomItem(int index)
    {
      _estimateItemsHelper.RetakeoffEstimateItem(index, _reTakeoffCountBasedCustomItemAsCountBased.ItemDescription, _reTakeoffCountBasedCustomItemAsCountBased.MeasureType, _reTakeoffCountBasedCustomItemAsCountBased.Quantity);
    }

    [Given(@"the estimator retakeoff empty size custom item at index (.*)")]
    public void GivenTheEstimatorRetakeoffEmptySizeCustomItemAtIndex(int index)
    {
      _estimateItemsHelper.RetakeoffEstimateItem(index, _customItemWithEmptySize.ItemDescription, _customItemWithEmptySize.MeasureType, _customItemWithEmptySize.Quantity);
    }

    [Given(@"the estimator retakeoff length based custom item as count based custom item")]
    public void GivenTheEstimatorRetakeoffLengthBasedCustomItemAsCountBasedCustomItem()
    {
      _estimateItemsHelper.RetakeoffEstimateItem(2, _reTakeoffLengthBasedCustomItemAsCountBased.ItemDescription, _reTakeoffLengthBasedCustomItemAsCountBased.MeasureType, _reTakeoffLengthBasedCustomItemAsCountBased.Quantity);
    }

    [Given(@"the estimator retakeoff length based custom item as length based custom item")]
    public void GivenTheEstimatorRetakeoffLengthBasedCustomItemAsLengthBasedCustomItem()
    {
      _estimateItemsHelper.RetakeoffEstimateItem(2, _reTakeoffLengthBasedCustomItemAsLengthBased.ItemDescription, _reTakeoffLengthBasedCustomItemAsLengthBased.MeasureType, _reTakeoffLengthBasedCustomItemAsLengthBased.Quantity);
    }

    [Given(@"the estimator retakeoff length based custom item at index (.*) as length based custom item")]
    public void GivenTheEstimatorRetakeoffLengthBasedCustomItemAtIndexAsLengthBasedCustomItem(int index)
    {
      _estimateItemsHelper.RetakeoffEstimateItem(index, _reTakeoffLengthBasedCustomItemAsLengthBased.ItemDescription, _reTakeoffLengthBasedCustomItemAsLengthBased.MeasureType, _reTakeoffLengthBasedCustomItemAsLengthBased.Quantity);
    }

    [Given(@"the estimator selects to Create and Takeoff Custom Item slider")]
    public void GivenTheEstimatorSelectsToCreateAndTakeoffCustomItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.OpenCreateAndTakeoffEstimateItemSlider();
    }

    [Given(@"the estimator takeoff a count based Custom item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedCustomItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedCustomItemInFullscreen();
    }

    [Given(@"the estimator takeoff a length based Custom item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedCustomItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedCustomItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Count based Custom item in Graphical Takeoff")]
    public void GivenTheEstimatorTakesOffACountBasedCustomItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedCustomItemInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Custom item in Graphical Takeoff")]
    public void GivenTheEstimatorTakesOffALengthBasedCustomItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedCustomItemInGraphical();
    }

    [Then(@"the count based custom item is created and displayed in custom item grid")]
    public void ThenTheCountBasedCustomItemIsCreatedAndDisplayedInCustomItemGrid()
    {
      _estimateItemsHelper.VerifyEstimateItemInEstimateItemsGrid(_scenarioRegionIndustry, _countBasedCustomItem, 0);
    }

    [Then(@"the count based custom item is displayed in audit trail grid")]
    public void ThenTheCountBasedCustomItemIsDisplayedInAuditTrailGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item is committed again in audit trail")]
    public void ThenTheCustomItemIsCommittedAgainInAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      Assert.Equal(2, _auditTrailPage.ReturnNoOfRowsInGrid());
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _reTakeoffCountBasedCustomItemAsCountBased, 0);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item is deleted from audit trail")]
    public void ThenTheCustomItemIsDeletedFromAuditTrail()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
    }

    [Then(@"the custom item is deleted in custom items page")]
    public void ThenTheCustomItemIsDeletedInCustomItemsPage()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _customItemPage.WaitForCatalogNumberHeaderToBeVisible();
      Assert.Equal(0, _customItemPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item is displayed in audit trail grid")]
    public void ThenTheCustomItemIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item slider is closed")]
    public void ThenTheCustomItemSliderIsClosed()
    {
      Assert.True(_customItemPage.IsCreateItemButtonDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item values are updated in audit trail page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInAuditTrailPageGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item values are updated in custom items page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInCustomItemsPageGrid()
    {
      _estimateItemsHelper.VerifyEstimateItemInEstimateItemsGrid(_scenarioRegionIndustry, _editCustomItem, 0);
    }

    [Then(@"the Custom Length Based Item is displayed in audit trail grid")]
    public void ThenTheCustomLengthBasedItemIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedCustomItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based custom item is created and displayed in custom item grid")]
    public void ThenTheLengthBasedCustomItemIsCreatedAndDisplayedInCustomItemGrid()
    {
      _estimateItemsHelper.VerifyEstimateItemInEstimateItemsGrid(_scenarioRegionIndustry, _lengthBasedCustomItem, 0);
    }

    [Then(@"the length based custom item is displayed in audit trail grid")]
    public void ThenTheLengthBasedCustomItemIsDisplayedInAuditTrailGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels the creation of custom item")]
    public void WhenTheEstimatorCancelsTheCreationOfCustomItem()
    {
      _createAndTakeoffItemSliderPage.ClickCancelButton();
    }

    [When(@"the estimator creates and commits a count custom item")]
    public void WhenTheEstimatorCreatesAndCommitsACountCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _countBasedCustomItem);
    }

    [When(@"the estimator creates and commits a length custom item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _estimateItemsHelper.CreateAndCommitEstimateItem(_scenarioRegionIndustry, _lengthBasedCustomItem);
    }

    [When(@"the estimator edits custom item values")]
    public void WhenTheEstimatorEditsCustomItemValues()
    {
      _estimateItemsHelper.UpdateEstimateItem(_editCustomItem);
    }

    [When(@"the estimator navigates to audit trail")]
    public void WhenTheEstimatorNavigatesToAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    [When(@"the estimator selects a custom item and click on takeoff button enters quantity to retakeoff item")]
    public void WhenTheEstimatorSelectsACustomItemAndClickOnTakeoffButtonEntersQuantityToRetakeoffItem()
    {
      _estimateItemsHelper.RetakeoffEstimateItem(1, _reTakeoffCountBasedCustomItemAsCountBased.ItemDescription, _reTakeoffCountBasedCustomItemAsCountBased.MeasureType, _reTakeoffCountBasedCustomItemAsCountBased.Quantity);
    }

    [When(@"the estimator selects the custom item and click on delete icon")]
    public void WhenTheEstimatorSelectsTheCustomItemAndClickOnDeleteIcon()
    {
      _auditTrailHelper.DeleteItemFromAuditTrail(0);
    }
  }
}
