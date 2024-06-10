using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CircleData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Scales
{
  [Binding]
  public class CircleScalesSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];
    private int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    #endregion Canvas Coordinates Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];
    private DefaultDrawingScales _metricScales = scales[3];

    #endregion Scale Data

    #region Private Variables

    private static List<CircleData> _circleScaleChangeDataAll;
    private static CircleData _globalCalibratedExpectedAreaPerimeter;
    private static CircleData _globalExpectedAreaPerimeter;
    private static CircleData _imperialAreaPerimeter;
    private static CircleData _imperialCalibratedAreaPerimeter;
    private static CircleData _metricAreaPerimeter;
    private static CircleData _metricCalibratedAreaPerimeter;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CircleScalesSteps
      (
      LC_AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasScaleHelper canvasScaleHelper,
      CanvasSetupHelper canvasSetupHelper,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleHelper = canvasScaleHelper;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<CircleData>>(File.ReadAllText(@"TestData/CircleData/CircleData.json"));
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _imperialAreaPerimeter = _circleScaleChangeDataAll[2];
      _imperialCalibratedAreaPerimeter = _circleScaleChangeDataAll[3];
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _metricAreaPerimeter = _circleScaleChangeDataAll[4];
      _metricCalibratedAreaPerimeter = _circleScaleChangeDataAll[5];
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    [Then(@"the estimator validates the circle quantities updated by calibration")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdatedByCalibration()
    {
      _assertHelper.CircleAssertHelper(_globalCalibratedExpectedAreaPerimeter);
    }

    [Then(@"the estimator validates the circle quantities updated by scale change")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdatedByScaleChange()
    {
      _assertHelper.CircleAssertHelper(_globalExpectedAreaPerimeter);
    }

    [When(@"the estimator updates annotation scale on canvas")]
    public void WhenTheEstimatorUpdatesAnnotationScaleOnCanvas()
    {
      var updatedScale = CreateJobDrawCircle();

      _canvasSetupHelper.SetScale(updatedScale, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator updates annotation scale on drawings page")]
    public void WhenTheEstimatorUpdatesAnnotationScaleOnDrawingsPage()
    {
      var updatedScale = CreateJobDrawCircle();

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, updatedScale);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator updates annotation scale via calibration")]
    public void WhenTheEstimatorUpdatesAnnotationScaleViaCalibration()
    {
      int[] xyCoords1 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };

      _ = CreateJobDrawCircle();
      _canvasScaleHelper.CalibrateDrawingScale(xyCoords1, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    private string CreateJobDrawCircle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      var updatedScale = _imperialScales.threeSixteenthToOne;
      _globalExpectedAreaPerimeter = _imperialAreaPerimeter;
      _globalCalibratedExpectedAreaPerimeter = _imperialCalibratedAreaPerimeter;

      if (_isMetric)
      {
        updatedScale = _metricScales.oneTo1000;
        _globalExpectedAreaPerimeter = _metricAreaPerimeter;
        _globalCalibratedExpectedAreaPerimeter = _metricCalibratedAreaPerimeter;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
      return updatedScale;
    }
  }
}
