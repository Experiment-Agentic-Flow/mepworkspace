using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class DrawingCompareFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Length Data

    private static LengthData _expected3SegmentLengthData;
    private static LengthData _threeSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Common Annotation Data

    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Common Drawing Compare Data

    private DrawingData drawingCompareCommon = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    #endregion Common Drawing Compare Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private DrawingComparePage _drawingComparePage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingCompareFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    DrawingCompareHelper drawingCompareHelper,
    DrawingComparePage drawingComparePage,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    LC_AssertHelper assertHelper,
    ScenarioContext scenarioContext,
    WaitHelper waitHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _drawingComparePage = drawingComparePage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _expectedAnnotationType = common[17];
      _expectedLinkState = common[13];
      _threeSegmentImperial = data[3];
      _threeSegmentMetric = data[5];
    }

    #endregion Constructor

    [Then(@"the estimator validates the linked length annotation is present on resulting compare to drawing")]
    public void ThenTheEstimatorValidatesTheLinkedLengthAnnotationIsPresentOnResultingCompareToDrawing()
    {
      int[] xyCoordsSelect = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsDeselect = { xy250CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelect);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDeselect);
    }

    [Then(@"the estimator validates the saved overlay is created")]
    public void ThenTheEstimatorValidatesTheSavedOverlayIsCreated()
    {
      _waitHelper.PowerNap("medium");
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickViewSavedOverlayButton(1);
      _waitHelper.PowerNap("large");
      Assert.Equal("Warning, all existing and new annotations are associated with the active drawing and not the drawing overlay", _drawingComparePage.ReturnTextSavedOverlayWarningText());
      Assert.Equal("MultiPageDrawing1 vs. MultiPageDrawing2", _drawingComparePage.ReturnTextSavedOverlayName());
    }

    [When(@"the estimator draws a linked length and performs a drawing compare with auto alignment")]
    public void WhenTheEstimatorDrawsALinkedLengthAndPerformsADrawingCompareWithAutoAlignment()
    {
      PerformDrawingCompareWithAlignmentLinkedAnnotation("autoalignment");
    }

    [When(@"the estimator draws a linked length and performs a drawing compare with manual alignment")]
    public void WhenTheEstimatorDrawsALinkedLengthAndPerformsADrawingCompareWithManualAlignment()
    {
      PerformDrawingCompareWithAlignmentLinkedAnnotation("manualAlignment");
    }

    private void PerformDrawingCompareWithAlignmentLinkedAnnotation(string alignmentOption)
    {
      int[] xyCoords = {
          xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
          xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
          xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
          xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _defaultStyleData;
      }

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
    }
  }
}
