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

    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];

    #endregion

    #region Private Variables
    private AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasScaleHelper _canvasScaleHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private static ScaleChangeCircleData _imperialScaleChange;
    private static ScaleChangeCircleData _imperialScaleCalibrated;
    private static ScaleChangeCircleData _metricScaleChange;
    private static ScaleChangeCircleData _metricScaleCalibrated;
    private static List<ScaleChangeCircleData> _circleScaleChangeDataAll;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private WaitHelper _waitHelper;

    #endregion

    #region Constructor
    public CircleScalesSteps
      (
      AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasScaleHelper canvasScaleHelper,
      CanvasSetupHelper canvasSetupHelper,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      WaitHelper waitHelper)
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleHelper = canvasScaleHelper;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<ScaleChangeCircleData>>(File.ReadAllText(@"TestData/Circle/ScaleChangeCircleData.json"));
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imperialScaleChange = _circleScaleChangeDataAll[0];
      _imperialScaleCalibrated = _circleScaleChangeDataAll[1];
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _metricScaleChange = _circleScaleChangeDataAll[2];
      _metricScaleCalibrated = _circleScaleChangeDataAll[3];
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _waitHelper = waitHelper;
    }

    #endregion

    [When(@"the estimator updates annotation scale on canvas")]
    public void WhenTheEstimatorUpdatesAnnotationScaleOnCanvas()
    {
      int[] xyCoords = { 85, 88 };

      var updatedScale = CreateJobDrawCircleDefaultLayer();
      _canvasSetupHelper.SetScale(updatedScale, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator updates annotation scale on drawings page")]
    public void WhenTheEstimatorUpdatesAnnotationScaleOnDrawingsPage()
    {
      int[] xyCoords1 = { 85, 88 };

      var updatedScale = CreateJobDrawCircleDefaultLayer();

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, updatedScale);
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    [When(@"the estimator updates annotation scale via calibration")]
    public void WhenTheEstimatorUpdatesAnnotationScaleViaCalibration()
    {
      int[] xyCoords = { 85, 88 };
      int[] xyCoords1 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };

      var updatedScale = CreateJobDrawCircleDefaultLayer();

      _canvasScaleHelper.CalibrateDrawingScale(xyCoords1, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the circle quantities updated by scale change")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdatedByScaleChange()
    {
      var scaleChangeCircleData = _imperialScaleChange;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        scaleChangeCircleData = _metricScaleChange;
      }
      _assertHelper.CircleAssertHelper(scaleChangeCircleData);
    }

    [Then(@"the estimator validates the circle quantities updated by calibration")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdatedByCalibration()
    {
      var scaleChangeCircleData = _imperialScaleCalibrated;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        scaleChangeCircleData = _metricScaleCalibrated;
      }
      _assertHelper.CircleAssertHelper(scaleChangeCircleData);
    }

    private string CreateJobDrawCircleDefaultLayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      var updatedScale = _imperialScales.threeSixteenthToOne;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        updatedScale = _metricScales.oneTo1000;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
      return updatedScale;
    }

  }
}
