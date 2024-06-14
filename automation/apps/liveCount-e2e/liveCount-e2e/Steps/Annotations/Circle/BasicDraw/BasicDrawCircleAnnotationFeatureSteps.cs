using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.Circle.BasicDraw
{
  [Binding]
  internal class BasicDrawCircleAnnotationFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Circle Data

    private static CircleData _expectedCircleData;
    private static CircleData _imperialCircleData;
    private static CircleData _metricCircleData;
    private static List<CircleData> data = JsonConvert.DeserializeObject<List<CircleData>>(File.ReadAllText(@"TestData/CircleData/CircleData.json"));
    
    #endregion Circle Data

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

    public BasicDrawCircleAnnotationFeatureSteps
     (
     LC_AssertHelper assertHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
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
      _imperialCircleData = data[0];
      _metricCircleData = data[1];
      _expectedAnnotationType = common[3];
    }

    #endregion Constructor

    [Then(@"the estimator validates the drawn circle annotation")]
    public void ThenTheEstimatorValidatesTheDrawnCircleAnnotation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_expectedCircleData);
    }

    [When(@"the estimator draws a circle annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsACircleAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicCircleAnnotation();
    }

    [When(@"the estimator draws a circle annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsACircleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawBasicCircleAnnotation();
    }

    [When(@"the estimator locks the circle annotation via the context menu")]
    public void WhenTheEstimatorLocksTheCircleAnnotationViaTheContextMenu()
    {

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicCircleAnnotation();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawBasicCircleAnnotation()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };

        _expectedCircleData = _imperialCircleData;
        _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expectedCircleData = _metricCircleData;
        _expectedStyleData = _customStyleData;
      }

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
    }
  }
}
  

