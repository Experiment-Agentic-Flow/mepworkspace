using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Dimension;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using System.Threading;

namespace liveCount_e2e.Steps.Annotations.Dimension.BasicDraw
{
  [Binding]
  class BasicDrawDimensionAnnotationFeatureSteps
  {

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    #endregion Data

    #region Private Variables

    private static List<DimensionData> _dimensionDataAll;
    private static DimensionData _imperialDimensionData;
    private static DimensionData _metricDimensionData;
    private static DimensionData _customDimensionStyleData;
    private static DimensionData _defaultDimensionStyleData;
    private static DimensionData _expectedDimensionLengthData;
    private static DimensionData _expectedDimensionStyleData;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawDimensionAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     HeaderPage headerpage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     ScenarioContext scenarioContext,
     UserSettingsPage userSettingsPage,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
      _dimensionDataAll = JsonConvert.DeserializeObject<List<DimensionData>>(File.ReadAllText(@"TestData/Dimension/DimensionData.json"));
      _imperialDimensionData = _dimensionDataAll[0];
      _metricDimensionData = _dimensionDataAll[1];
      _defaultDimensionStyleData = _dimensionDataAll[2];
      _customDimensionStyleData = _dimensionDataAll[3];
    }

    #endregion Constructor

    [When(@"the estimator upload a single page drawing and draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawDefaultDimension();
    }

    private void DrawDefaultDimension()
    {
      int[] xyCoords1 = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _defaultDimensionStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _defaultDimensionStyleData;
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator uploads a multi page drawing and draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawDefaultDimension();
    }

    [Then(@"the estimator validates the dimension annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, defaultTotalLength: _expectedDimensionLengthData.defaultTotalLength);
    }

    [When(@"the estimator upload a single page drawing and draws a dimension annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawCustomDimension();
    }

    private void DrawCustomDimension()
    {
      int[] xyCoords1 = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _customDimensionStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _customDimensionStyleData;
      }

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator uploads a multiple page drawing and draws a dimension annotation on custom layer with custom style")]
    public void WhenTheEstimatorUploadsAMultiplePageDrawingAndDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      DrawCustomDimension();
    }

    [Then(@"the estimator validates the dimension annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnCustomLayerAndStyle()
    {
      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, defaultTotalLength: _expectedDimensionLengthData.defaultTotalLength);
    }

    [When(@"the estimator upload a single page drawing, activates polar mode then draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorUploadASinglePageDrawingActivatesPolarModeThenDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      DrawDefaultDimensionPolarMode();
    }

    private void DrawDefaultDimensionPolarMode()
    {
      int[] xyCoords1 = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _defaultDimensionStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _defaultDimensionStyleData;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the dimension annotation drawn with polar mode on default layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnWithPolarModeOnDefaultLayerAndStyle()
    {
      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, polarModeTotalLength: _expectedDimensionLengthData.polarModeTotalLength);
    }

    [When(@"the estimator selects the dimension annotation drawn with polar active")]
    public void WhenTheEstimatorSelectsTheDimensionAnnotationDrawnWithPolarActive()
    {
      int[] xyCoords = { 100, 85 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
