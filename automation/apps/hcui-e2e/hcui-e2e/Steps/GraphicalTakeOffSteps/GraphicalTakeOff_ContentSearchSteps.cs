using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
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
using MEP.automation.graphicalTakeoff.Helper;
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
  public sealed class GraphicalTakeOff_ContentSearchSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private ContentSearchPage _contentsearchPage;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[0];
    private EstimateLineItemData _countBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[3];
    private Content _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[2];
    private Content _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private DrawingHelper _hcuiDrawingHelper;
    private DrawingsHelper _lcuiDrawingHelper;
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[6];
    private EstimateLineItemData _lengthAndCountBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[7];
    private Content _lengthAndCountBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[5];
    private Content _lengthBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private Content _lengthBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;
    private WaitHelper _waitHelper;

    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private Content _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private Content _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content _lengthAndCountBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private Content _lengthBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private Content _lengthBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private CustomItemsData _countBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[0];
    private CustomItemsData _countBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[3];
    private CustomItemsData _countBasedTradeService = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private CustomItemsData _countBasedTradeServiceAfterUndo = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[2];
    private CustomItemsData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[6];
    private CustomItemsData _lengthAndCountBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[7];
    private CustomItemsData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[5];
    private CustomItemsData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private int[] xyCoords = { 85, 85, 200, 200 };

    public GraphicalTakeOff_ContentSearchSteps(
      AssertHelper assertHelper, ContentSearchPage contentSearchPage,
      AuditTrailPage auditTrailPage, CommonHelper commonHelper, DrawingHelper hcuiDrawingHelper,
      ContentSearchHelper contentSearchHelper,
      DrawingsHelper lcuiDrawingsHelper, CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeOffHelper graphicalTakeOffHelper,
      ProjectHelper projectHelper, ScenarioContext scenarioContext,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _contentsearchPage = contentSearchPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator creates a project, estimate and uploads a drawing")]
    public void GivenTheEstimatorCreatesAProjectEstimateAndUploadsADrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithDrawings();
      _lcuiDrawingHelper.UploadAnyDrawing(canvasDrawing.singlePageDrawing, FileExtension.Png);
      _lcuiDrawingHelper.WaitForDrawingToBeUploaded(canvasDrawing.singlePageDrawing);
      _hcuiDrawingHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    [Then(@"the Audit Trail contains the count based assembly")]
    public void ThenTheAuditTrailContainsTheCountBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the count based Trade Service")]
    public void ThenTheAuditTrailContainsTheCountBasedTradeService()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedTradeService, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length and count based assembly")]
    public void ThenTheAuditTrailContainsTheLengthAndCountBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length based assembly")]
    public void ThenTheAuditTrailContainsTheLengthBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length based Trade Service")]
    public void ThenTheAuditTrailContainsTheLengthBasedTradeService()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedTradeService, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Assembly item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedAssemblyItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedAssemblyAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedTradeServiceItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedTradeServiceAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the length and count based Assembly item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheLengthAndCountBasedAssemblyItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssemblyAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels takeoff for a count based Assembly")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a count based Trade Service")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length and count based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthAndCountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based Trade Service")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator selects the count for a count based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedAssemblyUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectCountAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the count for a count based Trade Service, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedTradeServiceUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectCountAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length and count for a LnC based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthAndCountForALnCBasedAssemblyUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length for a length based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthForALengthBasedAssemblyUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length for a length based Trade Service, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthForALengthBasedTradeServiceUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator takeoff a count based assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a count based Trade Service")]
    public void WhenTheEstimatorTakeOffACountBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length and count based assembly")]
    public void WhenTheEstimatorTakeoffALengthAndCountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based assembly")]
    public void WhenTheEstimatorTakeoffALengthBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based Trade Service")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCommitInCanvas();
    }

    #region private methods

    private void SelectCountAndUndoThenCommitInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "undo");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectLengthOrLnCAndUndoThenCommitInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "undo");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectMeasureTypeAndCancelInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectMeasureTypeAndCommitInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    #endregion private methods
  }
}
