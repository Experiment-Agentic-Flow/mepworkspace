using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.FreehandHighlighter.BasicDraw
{
  [Binding]
  internal class BasicDrawFreehandHighlighterFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #endregion Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawFreehandHighlighterFeatureSteps
     (
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage

     )
    {
      _assertHelper = assertHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[6];
    }

    #endregion Constructor

    [Then(@"the estimator validates the freehand highlighter annotation drawn")]
    public void ThenTheEstimatorValidatesTheFreehandHighlighterAnnotationDrawn()
    {
      _assertHelper.HighlighterAssertHelper(_expectedStyleData, _expectedAnnotationType);
    }

    [When(@"the estimator draws a freehand highlighter annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawFreehandHighlighterAnnotation();
    }

    [When(@"the estimator draws a freehand highlighter annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawFreehandHighlighterAnnotation();
    }

    [When(@"the estimator locks the freehand highlighter annotation via the context menu")]
    public void WhenTheEstimatorLocksTheFreehandHighlighterAnnotationViaTheContextMenu()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawFreehandHighlighterAnnotation();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawFreehandHighlighterAnnotation()
    {
      int[] xyCoords =
      {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord
      };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("FreehandHighlighter", "ClickAndDrag", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
