using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.Canvas;
using liveCount_e2e.TestData.Circle;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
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
    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<DrawingScale> scales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"));
    private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];
    private int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    #endregion Data

    #region Private Variables

    private static List<CircleAreaPerimeter> _circleScaleChangeDataAll;
    private static CircleAreaPerimeter _globalCalibratedExpectedAreaPerimeter;
    private static CircleAreaPerimeter _globalExpectedAreaPerimeter;
    private static CircleAreaPerimeter _imperialAreaPerimeter;
    private static CircleAreaPerimeter _imperialCalibratedAreaPerimeter;
    private static CircleAreaPerimeter _metricAreaPerimeter;
    private static CircleAreaPerimeter _metricCalibratedAreaPerimeter;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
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
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleHelper = canvasScaleHelper;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<CircleAreaPerimeter>>(File.ReadAllText(@"TestData/Circle/CircleAreaPerimeter.json"));
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imperialAreaPerimeter = _circleScaleChangeDataAll[0];
      _imperialCalibratedAreaPerimeter = _circleScaleChangeDataAll[1];
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _metricAreaPerimeter = _circleScaleChangeDataAll[2];
      _metricCalibratedAreaPerimeter = _circleScaleChangeDataAll[3];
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
      _canvasSetupHelper.LaunchCanvasSetActualSize();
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
