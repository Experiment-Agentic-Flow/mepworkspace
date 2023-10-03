using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.UnlinkedArea;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
  {
    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private UnlinkedAreaData annotationPropertiesImperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"))[0];
    private UnlinkedAreaData annotationPropertiesMetricDefaultLayerStyle = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"))[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];

    #endregion Data

    #region Private Variables

    private static UnlinkedAreaData _customUnlinkedAreaStyleData;
    private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
    private static UnlinkedAreaData _expectedUnlinkedAreaLengthData;
    private static UnlinkedAreaData _expectedUnlinkedAreaStyleData;
    private static UnlinkedAreaData _imperialUnlinkedAreaData;
    private static UnlinkedAreaData _metricUnlinkedAreaData;
    private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
    private LC_AssertHelper _assertHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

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
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
      _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
      _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
      _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
      _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the unlinked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for ""([^""]*)""")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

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

      _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;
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

      _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
