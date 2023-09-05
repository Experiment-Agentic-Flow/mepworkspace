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

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
  {
    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];

    #endregion Data

    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LC_AssertHelper _assertHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
    private static UnlinkedAreaData _customUnlinkedAreaStyleData;
    private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
    private static UnlinkedAreaData _expectedUnlinkedAreaLengthData;
    private static UnlinkedAreaData _expectedUnlinkedAreaStyleData;
    private static UnlinkedAreaData _imperialUnlinkedAreaData;
    private static UnlinkedAreaData _metricUnlinkedAreaData;
    private string _scenarioRegionIndustry;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedAreaAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
      _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
    }

    #endregion Constructor

    [When(@"the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawDefaultUnlinkedArea();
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
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawDefaultUnlinkedArea();
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style")]
    [Then(@"the estimator validates the linked area annotation copy drawn on default layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
    }

    [When(@"the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawCustomUnlinkedArea(); ;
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

    [When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawCustomUnlinkedArea();
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on custom layer and style")]
    [Then(@"the estimator validates the linked area annotation copy drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
    }
  }
}
