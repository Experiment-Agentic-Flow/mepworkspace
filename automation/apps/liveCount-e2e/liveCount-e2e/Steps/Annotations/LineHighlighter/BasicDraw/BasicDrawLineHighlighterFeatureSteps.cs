using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LineHighlighter.BasicDraw
{
  [Binding]
  internal class BasicDrawLineHighlighterFeatureSteps
  {
    #region region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion region Canvas Coordinates Data

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleLayer = common[16];
    private CommonAnnotationData _defaultStyleLayer = common[15];
    private CommonAnnotationData _type = common[7];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawLineHighlighterFeatureSteps
     (
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage
     )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _assertHelper = assertHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the line highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLineHighlighterAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type);
    }

    [Then(@"the estimator validates the line highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLineHighlighterAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type);
    }

    [When(@"the estimator draws a line highlighter annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsALineHighlighterAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawLineHighlighter();
    }

    [When(@"the estimator draws a line highlighter annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsALineHighlighterAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawLineHighlighter();
    }

    [When(@"the estimator locks the line highlighter annotation via the context menu")]
    public void WhenTheEstimatorLocksTheLineHighlighterAnnotationViaTheContextMenu()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawLineHighlighter();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawLineHighlighter()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(300, 85)
        };

      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("LineHighlighter", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
