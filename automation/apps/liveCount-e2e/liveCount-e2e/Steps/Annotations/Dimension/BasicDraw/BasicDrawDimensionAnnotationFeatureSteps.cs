using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Dimension.BasicDraw
{
  [Binding]
  internal class BasicDrawDimensionAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Dimension Data

    private static DimensionData _dimensionLengthCalibratedScale;
    private static DimensionData _dimensionLengthImperial;
    private static DimensionData _dimensionLengthImperialPolar;
    private static DimensionData _dimensionLengthMetric;
    private static DimensionData _dimensionLengthScaleUpdateCanvas;
    private static DimensionData _resizedDimensionMetric;
    private static DimensionData _updatedDrawingPageScale;
    private static DimensionData _updatedStyleData;
    private static List<DimensionData> data = JsonConvert.DeserializeObject<List<DimensionData>>(File.ReadAllText(@"TestData/Dimension/DimensionData.json"));

    #endregion Dimension Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Scale Data

    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DimensionHelper _dimensionHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private HeaderPage _headerPage;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawDimensionAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DimensionHelper dimensionHelper,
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
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _dimensionHelper = dimensionHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[5];
      _dimensionLengthImperial = data[0];
      _updatedStyleData = data[1];
    }

    #endregion Constructor

    #region Scenario: Draw a dimension Annotation on default layer and style, update style, copy paste and lock annotation

    [Then(@"the estimator copy and pastes the dimension on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheDimensionOnTheSameDrawing()
    {
      PointCoords[] selectSourceDimension = { new(100, 85) };
      PointCoords[] deSelectDimension = { new(500, 500) };
      PointCoords[] deSelectPastedDimension = { new(600, 600) };
      PointCoords[] selectPastedDimension = { new(560, 517) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceDimension);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimension);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPastedDimension);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedDimension);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _updatedStyleData);
    }

    [Then(@"the estimator locks the dimension annotation via the context menu")]
    public void ThenTheEstimatorLocksTheDimensionAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _dimensionHelper.DrawDimensionOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _dimensionLengthImperial);
    }

    [When(@"the estimator updates the dimension style properties")]
    public void WhenTheEstimatorUpdatesTheDimensionStyleProperties()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _dimensionHelper.UpdateDimensionStyleProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _updatedStyleData);
    }

    #endregion Scenario: Draw a dimension Annotation on default layer and style, update style, copy paste and lock annotation

    //[Then(@"the estimator validates the dimension annotation drawn on custom layer and style")]
    //public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnCustomLayerAndStyle()
    //{
    //  _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, _expectedDimensionLengthData.defaultTotalLength);
    //}

    //[Then(@"the estimator validates the dimension annotation drawn on default layer and style")]
    //public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnDefaultLayerAndStyle()
    //{
    //  _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, _expectedDimensionLengthData.defaultTotalLength);
    //}

    //[Then(@"the estimator validates the dimension annotation drawn with polar mode on default layer and style")]
    //public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnWithPolarModeOnDefaultLayerAndStyle()
    //{
    //  _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, _expectedDimensionLengthData.polarModeTotalLength);
    //}

    //[When(@"the estimator locks the dimension annotation via the context menu")]
    //public void WhenTheEstimatorLocksTheDimensionAnnotationViaTheContextMenu()
    //{
    //  PointCoords[] xyPointCoords = {
    //    new(85, 85),
    //    new(85, 200)
    //  };

    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Dimension", xyPointCoords);
    //  _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption (85, 85, "lock");
    //}

    //[When(@"the estimator selects the dimension annotation")]
    //public void WhenTheEstimatorSelectsTheDimensionAnnotation()
    //{
    //  int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //}

    //[When(@"the estimator selects the dimension annotation drawn with polar active")]
    //public void WhenTheEstimatorSelectsTheDimensionAnnotationDrawnWithPolarActive()
    //{
    //  int[] xyCoords = { 100, 85 };
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //}

    //[When(@"the estimator upload a single page drawing, activates polar mode then draws a dimension annotation on default layer with default style")]
    //public void WhenTheEstimatorUploadASinglePageDrawingActivatesPolarModeThenDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  DrawDefaultDimensionPolarMode();
    //}

    //[When(@"the estimator upload a single page drawing and draws a dimension annotation on custom layer with custom style")]
    //public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  DrawCustomDimension();
    //}

    //[When(@"the estimator upload a single page drawing and draws a dimension annotation on default layer with default style")]
    //public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  DrawDefaultDimension();
    //}

    //[When(@"the estimator uploads a multi page drawing and draws a dimension annotation on default layer with default style")]
    //public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    //  DrawDefaultDimension();
    //}

    //[When(@"the estimator uploads a multiple page drawing and draws a dimension annotation on custom layer with custom style")]
    //public void WhenTheEstimatorUploadsAMultiplePageDrawingAndDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    //  DrawCustomDimension();
    //}

    //private void DrawCustomDimension()
    //{
    //  int[] xyCoords1 = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
    //  };

    //  _expectedDimensionLengthData = _imperialDimensionData;
    //  _expectedDimensionStyleData = _customDimensionStyleData;

    //  if (_isMetric)
    //  {
    //    _expectedDimensionLengthData = _metricDimensionData;
    //    _expectedDimensionStyleData = _customDimensionStyleData;
    //  }

    //  _leftHandNavigationPanelPage.ClickDrawingsLink();
    //  _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
    //}

    //private void DrawDefaultDimension()
    //{
    //  int[] xyCoords1 = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
    //  };

    //  _expectedDimensionLengthData = _imperialDimensionData;
    //  _expectedDimensionStyleData = _defaultDimensionStyleData;

    //  if (_isMetric)
    //  {
    //    _expectedDimensionLengthData = _metricDimensionData;
    //    _expectedDimensionStyleData = _defaultDimensionStyleData;
    //  }
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
    //}

    //private void DrawDefaultDimensionPolarMode()
    //{
    //  int[] xyCoords1 = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
    //  };

    //  _expectedDimensionLengthData = _imperialDimensionData;
    //  _expectedDimensionStyleData = _defaultDimensionStyleData;

    //  if (_isMetric)
    //  {
    //    _expectedDimensionLengthData = _metricDimensionData;
    //    _expectedDimensionStyleData = _defaultDimensionStyleData;
    //  }

    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  _leftHandNavigationPanelPage.ClickSettingsLink();
    //  _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
    //  _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
    //  Thread.Sleep(5000);
    //  _headerPage.ClickGoBackLink();
    //  _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
    //  _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords1);
  }
}
