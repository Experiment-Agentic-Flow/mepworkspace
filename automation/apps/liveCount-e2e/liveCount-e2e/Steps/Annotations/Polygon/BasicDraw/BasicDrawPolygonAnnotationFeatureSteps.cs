using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.PolygonData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.Polygon.BasicDraw
{
  [Binding]
  internal class BasicDrawPolygonAnnotationFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Polygon Data

    private static PolygonData _areaPerimeterImperial;
    private static PolygonData _areaPerimeterMetric;
    private static PolygonData _expectedAreaPerimeter;
    private static List<PolygonData> areaPerimeter = JsonConvert.DeserializeObject<List<PolygonData>>(File.ReadAllText(@"TestData/PolygonData/PolygonData.json"));

    #endregion Polygon Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;

    #endregion Private Variables

    #region Constructor

    public BasicDrawPolygonAnnotationFeatureSteps
     (
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[9];
      _areaPerimeterImperial = areaPerimeter[0];
      _areaPerimeterMetric = areaPerimeter[1];
    }

    #endregion Constructor

    [Then(@"the estimator validates the drawn polygon annotation drawn")]
    public void ThenTheEstimatorValidatesTheDrawnPolygonAnnotationDrawn()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_expectedAreaPerimeter);
    }

    [When(@"the estimator draws a polygon annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicPolygonAnnotation();
    }

    [When(@"the estimator draws a polygon annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawBasicPolygonAnnotation();
    }

    [When(@"the estimator locks the polygon annotation via the context menu")]
    public void WhenTheEstimatorLocksThePolygonAnnotationViaTheContextMenu()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicPolygonAnnotation();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawBasicPolygonAnnotation()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

      _expectedAreaPerimeter = _areaPerimeterImperial;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expectedAreaPerimeter = _areaPerimeterMetric;
        _expectedStyleData = _customStyleData;
      }

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
