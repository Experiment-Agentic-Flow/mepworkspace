using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
  {
    #region Data

    private static List<AreaAnnotationData> areaAnnotationData = JsonConvert.DeserializeObject<List<AreaAnnotationData>>(File.ReadAllText(@"TestData/AreaAnnotationData/AreaAnnotationData.json"));
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private AreaAnnotationData imperial = areaAnnotationData[0];
    private AreaAnnotationData metric = areaAnnotationData[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Private Variables

    private static List<AreaAnnotationData> _areaDataAll;
    private static List<CommonAnnotationData> _commonAnnotationDataAll;
    private static CommonAnnotationData _customAreaStyleData;
    private static CommonAnnotationData _defaultAreaStyleData;
    private static AreaAnnotationData _expectedAreaLengthData;
    private static CommonAnnotationData _expectedAreaStyleData;
    private static AreaAnnotationData _imperialAreaData;
    private static AreaAnnotationData _metricAreaData;
    private static CommonAnnotationData _type;
    private static CommonAnnotationData _user;

    private LC_AssertHelper _assertHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedAreaAnnotationFeatureSteps
     (
     LC_AssertHelper assertHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     ScenarioContext scenarioContext,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _imperialAreaData = _areaDataAll[0];
      _metricAreaData = _areaDataAll[1];

      _defaultAreaStyleData = _commonAnnotationDataAll[15];
      _customAreaStyleData = _commonAnnotationDataAll[16];

      _type = _commonAnnotationDataAll[1];
      _user = _commonAnnotationDataAll[0];

      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();

      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the unlinked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _assertHelper.CanvaStylePropertiesAssertHelper(_expectedAreaStyleData);
      _assertHelper.UnlinkedAreaAssertHelper(area: _expectedAreaLengthData.area, perimeter: _expectedAreaLengthData.perimeter);
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _assertHelper.CanvaStylePropertiesAssertHelper(_expectedAreaStyleData);
      _assertHelper.UnlinkedAreaAssertHelper(area: _expectedAreaLengthData.area, perimeter: _expectedAreaLengthData.perimeter);
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for ""([^""]*)""")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperial.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperial.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metric.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metric.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawCustomUnlinkedArea(); ;
    }

    [When(@"the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawDefaultUnlinkedArea();
    }

    [When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawCustomUnlinkedArea();
    }

    [When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawDefaultUnlinkedArea();
    }

    private void DrawCustomUnlinkedArea()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

      _expectedAreaLengthData = _imperialAreaData;
      _expectedAreaStyleData = _customAreaStyleData;

      if (_isMetric)
      {
        _expectedAreaLengthData = _metricAreaData;
        _expectedAreaStyleData = _customAreaStyleData;
      }
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void DrawDefaultUnlinkedArea()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

      _expectedAreaLengthData = _imperialAreaData;
      _expectedAreaStyleData = _defaultAreaStyleData;

      if (_isMetric)
      {
        _expectedAreaLengthData = _metricAreaData;
        _expectedAreaStyleData = _defaultAreaStyleData;
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
