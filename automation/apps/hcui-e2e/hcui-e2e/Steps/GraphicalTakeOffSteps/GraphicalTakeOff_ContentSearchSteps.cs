using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.DrawingHelper;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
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
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentsearchPage;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[0];
    private EstimateLineItemData _countBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[3];
    private EstimateLineItemData _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private EstimateLineItemData _countBasedTradeServiceAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[2];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private DrawingHelper _hcuiDrawingHelper;
    private DrawingsHelper _lcuiDrawingHelper;
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[6];
    private EstimateLineItemData _lengthAndCountBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthAndCountBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[5];
    private EstimateLineItemData _lengthBasedAssemblyContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private EstimateLineItemData _lengthBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    private DrawingData canvasDrawing = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private DefaultDrawingScales scale = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"))[2];
    private int[] xyCoords = { -725, -205, -525, -5 };
    PointCoords[] drawingPointCoords = { new(207, 200), new(407, 400) };

    public GraphicalTakeOff_ContentSearchSteps(
      AuditTrailPage auditTrailPage, CommonHelper commonHelper, DrawingHelper hcuiDrawingHelper,
      DrawingsHelper lcuiDrawingsHelper, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      GraphicalTakeOffHelper graphicalTakeOffHelper,
      ProjectHelper projectHelper, ScenarioContext scenarioContext,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      AssembliesHelper assembliesHelper, AssertHelper assertHelper, ContentSearchPage contentSearchPage,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _commonHelper = commonHelper;
      _contentsearchPage = contentSearchPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _hcuiDrawingHelper = hcuiDrawingHelper;
      _lcuiDrawingHelper = lcuiDrawingsHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _assembliesHelper = assembliesHelper;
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
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedAssembly, 0);
    }

    [Then(@"the Audit Trail contains the count based Trade Service")]
    public void ThenTheAuditTrailContainsTheCountBasedTradeService()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedTradeService, 0);
    }

    [Then(@"the Audit Trail contains the length and count based assembly")]
    public void ThenTheAuditTrailContainsTheLengthAndCountBasedAssembly()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthAndCountBasedAssembly, 0);
    }

    [Then(@"the Audit Trail contains the length based assembly")]
    public void ThenTheAuditTrailContainsTheLengthBasedAssembly()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthBasedAssembly, 0);
    }

    [Then(@"the Audit Trail contains the length based Trade Service")]
    public void ThenTheAuditTrailContainsTheLengthBasedTradeService()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthBasedTradeService, 0);
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Assembly item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedAssemblyItem()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedAssemblyAfterUndo, 0);
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedTradeServiceItem()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _countBasedTradeServiceAfterUndo, 0);
    }

    [Then(@"the Audit Trail Grid contains the updated values for the length and count based Assembly item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheLengthAndCountBasedAssemblyItem()
    {
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, _lengthAndCountBasedAssemblyAfterUndo, 0);
    }

    [When(@"the estimator cancels takeoff for a count based Assembly")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a count based Trade Service")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedTradeService()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length and count based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthAndCountBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based Trade Service")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedTradeService()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectMeasureTypeAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator selects the count for a count based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedAssemblyUndoOnceAndThenTakeoff()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectCountAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the count for a count based Trade Service, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedTradeServiceUndoOnceAndThenTakeoff()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectCountAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length and count for a LnC based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthAndCountForALnCBasedAssemblyUndoOnceAndThenTakeoff()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length for a length based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthForALengthBasedAssemblyUndoOnceAndThenTakeoff()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the length for a length based Trade Service, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheLengthForALengthBasedTradeServiceUndoOnceAndThenTakeoff()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      SelectLengthOrLnCAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator takeoff a count based assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a count based Trade Service")]
    public void WhenTheEstimatorTakeOffACountBasedTradeService()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length and count based assembly")]
    public void WhenTheEstimatorTakeoffALengthAndCountBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based assembly")]
    public void WhenTheEstimatorTakeoffALengthBasedAssembly()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _assembliesHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _assembliesHelper.TakeOffAssemblyContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based Trade Service")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeService()
    {
      LaunchCanvasSetActualSizeWithRetry();
      _commonHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _graphicalTakeOffHelper.SelectMeasureTypeAndCommitInCanvas();
    }

    #region private methods

    private void LaunchCanvasSetActualSizeWithRetry()
    {
      for (int attempt = 0; attempt < 2; attempt++)
      {
        try
        {
          _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
          return;
        }
        catch (WebDriverTimeoutException) when (attempt == 0)
        {
          _waitHelper.PowerNap("medium");
        }
        catch (ElementClickInterceptedException) when (attempt == 0)
        {
          _waitHelper.PowerNap("medium");
        }
      }

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }


    private void SelectCountAndUndoThenCommitInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(drawingPointCoords, "undo");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(drawingPointCoords, "commit");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectLengthOrLnCAndUndoThenCommitInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(drawingPointCoords, "undo");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(drawingPointCoords, "commit");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void SelectMeasureTypeAndCancelInCanvas()
    {
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(drawingPointCoords, "cancel");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    #endregion private methods
  }
}




