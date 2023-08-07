using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.DrawingHelper;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public sealed class GraphicalTakeOff_CustomItemSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentsearchPage;
    private CustomItemHelper _customItemHelper;
    private DrawingHelper _hcuiDrawingHelper;
    private DrawingsHelper _lcuiDrawingHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;

    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private EstimateLineItemData _countBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomItem.json"))[0];
    private EstimateLineItemData _countBasedCustomItemAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomItem.json"))[2];
    private EstimateLineItemData _createCountBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private EstimateLineItemData _createLengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private EstimateLineItemData _lengthBasedCustomItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomItem.json"))[1];
    private EstimateLineItemData _lengthBasedCustomItemAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/CustomItem.json"))[3];
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private int[] xyCoords = { 85, 100, 200, 250, 105, 105, 300, 300, 50, 50, 30, 30 };

    public GraphicalTakeOff_CustomItemSteps(
        AssertHelper assertHelper, ContentSearchPage contentSearchPage,
        CustomItemHelper customItemHelper,
        AuditTrailPage auditTrailPage, CommonHelper commonHelper, DrawingHelper hcuiDrawingHelper,
        DrawingsHelper lcuiDrawingsHelper, CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeOffHelper graphicalTakeOffHelper,
        ProjectHelper projectHelper, ScenarioContext scenarioContext,
        Spinners spinners,
        WaitHelper waitHelper
        )
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasSetupHelper = canvasSetupHelper;
      _commonHelper = commonHelper;
      _contentsearchPage = contentSearchPage;
      _customItemHelper = customItemHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
    }

    [Given(@"the estimator creates a project, estimate and uploads a multipage drawing")]
    public void GivenTheEstimatorCreatesAProjectEstimateAndUploadsAMultipageDrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithDrawings();
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.multiPageDrawing3, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.multiPageDrawing3);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.threeSixteenthToOne);
    }

    [When(@"the estimator takeoff a count based custom item")]
    public void WhenTheEstimatorTakeoffACountBasedCustomItem()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, xyCoords);
      CommitInTheCanvas();
    }

    [Then(@"the Audit Trail contains the count based custom item")]
    public void ThenTheAuditTrailContainsTheCountBasedCustomItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator takeoff a length based custom item")]
    public void WhenTheEstimatorTakeoffALengthBasedCustomItem()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createLengthBasedCustomItem, xyCoords);
      CommitInTheCanvas();
    }

    [Then(@"the Audit Trail contains the length based custom item")]
    public void ThenTheAuditTrailContainsTheLengthBasedCustomItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels takeoff for a count based custom item")]
    public void WhenTheEstimatorCancelsTakeoffForACountBasedCustomItem()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, xyCoords);
      CancelInTheCanvas();
    }

    [When(@"the estimator cancels takeoff for a length based custom item")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedCustomItem()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createLengthBasedCustomItem, xyCoords);
      CancelInTheCanvas();
    }

    [When(@"the estimator selects the count for a count based custom item, undo twice then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedCustomItemUndoTwiceThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createCountBasedCustomItem, xyCoords);
      UndoTwiceAndThenCommitInTheCanvas();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Custom item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedCustomItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedCustomItemAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator selects the count for a length based custom item, undo twice then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForALengthBasedCustomItemUndoTwiceThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateCustomItemUsingCoordinatesInTheCanvas(_createLengthBasedCustomItem, xyCoords);
      UndoTwiceAndThenCommitInTheCanvas();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the length based Custom item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheLengthBasedCustomItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedCustomItemAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    #region Private methods

    private void CommitInTheCanvas()
    {
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void CancelInTheCanvas()
    {
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentsearchPage.ClickAuditTrailLink();
    }

    private void UndoTwiceAndThenCommitInTheCanvas()
    {
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "undo");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "undo");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    #endregion Private methods
  }
}
