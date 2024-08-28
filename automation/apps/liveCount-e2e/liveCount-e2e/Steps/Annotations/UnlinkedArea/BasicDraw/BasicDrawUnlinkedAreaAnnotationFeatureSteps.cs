using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.PolygonData;
using MEP.automation.core.Helpers;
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
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    //private static CommonAnnotationData _customStyleData;
    //private static CommonAnnotationData _defaultStyleData;
    //private static CommonAnnotationData _expectedAnnotationType;
    //private static CommonAnnotationData _expectedLinkState;
    //private static CommonAnnotationData _expectedStyleData;
    //private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Area Annotation Data

    private static PolygonData _areaPerimeterCalibratedScale;
    private static PolygonData _areaPerimeterImperial;
    private static PolygonData _areaPerimeterImperialPolar;
    private static PolygonData _areaPerimeterMetric;
    private static PolygonData _areaPerimeterScaleUpdateCanvas;
    private static PolygonData _resizedAreaMetric;
    private static PolygonData _updatedDrawingPageScale;
    private static List<AreaAnnotationData> areaAnnotationData = JsonConvert.DeserializeObject<List<AreaAnnotationData>>(File.ReadAllText(@"TestData/AreaAnnotationData/AreaAnnotationData.json"));

    #endregion Area Annotation Data

    #region Private Variables

    private AreaHelper _areaHelper;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedAreaAnnotationFeatureSteps
     (
      AreaHelper areaHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
     LC_AssertHelper assertHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     ScenarioContext scenarioContext,
     CanvasContextMenuPage canvasContextMenuPage,
     WaitHelper waitHelper
     )
    {
      _areaHelper = areaHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _waitHelper = waitHelper;
      //_imperialAreaData = areaAnnotationData[0];
      //_metricAreaData = areaAnnotationData[1];
      //_defaultStyleData = common[15];
      //_customStyleData = common[16];
      //_expectedAnnotationType = common[1];
      //_expectedLinkState = common[14];
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    #region Scenario: Draw a Unlinked Area Annotation on default layer and style, update style, copy paste and lock annotation

    [Then(@"the estimator copy and pastes the unlinked area on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheUnlinkedAreaOnTheSameDrawing()
    {
      PointCoords[] deSelectAreaCoords = { new(500, 500) };
      PointCoords[] selectAreaCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAreaCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    [Then(@"the estimator locks the unlinked area annotation via the context menu")]
    public void ThenTheEstimatorLocksTheUnlinkedAreaAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawUnlinkedAreaOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator updates the unlinked area style properties")]
    public void WhenTheEstimatorUpdatesTheUnlinkedAreaStyleProperties()
    {
      _areaHelper.UpdateAreaStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    #endregion Scenario: Draw a Unlinked Area Annotation on default layer and style, update style, copy paste and lock annotation

    //[Then(@"the estimator validates the unlinked area annotation drawn")]
    //public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawn()
    //{
    //  _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
    //  _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    //  _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
    //  _assertHelper.AreaAssertHelper(_expectedAreaData);
    //}

    //[When(@"the estimator draws an unlinked area annotation on custom layer with custom style")]
    //public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    //{
    //  DrawCustomUnlinkedArea();
    //}

    //[When(@"the estimator draws an unlinked area annotation on default layer with default style")]
    //public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    //  DrawDefaultUnlinkedArea(); ;
    //}

    //[When(@"the estimator upload a single page drawing and draws an unlinked area annotation on custom layer with custom style")]
    //public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  DrawCustomUnlinkedArea(); ;
    //}

    //[When(@"the estimator upload a single page drawing and draws an unlinked area annotation on default layer with default style")]
    //public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
    //  DrawDefaultUnlinkedArea();
    //}

    //[When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on custom layer with custom style")]
    //public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    //  _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    //  DrawCustomUnlinkedArea();
    //}

    //[When(@"the estimator uploads a multi page drawing and draws an unlinked area annotation on default layer with default style")]
    //public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    //  _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    //  DrawDefaultUnlinkedArea();
    //}

    //private void DrawCustomUnlinkedArea()
    //{
    //  PointCoords[] xyPointCoords = {
    //    new(85, 85),
    //    new(200, 85),
    //    new(200, 250),
    //    new(85, 250)
    //  };

    //  _expectedAreaData = _imperialAreaData;
    //  _expectedStyleData = _customStyleData;

    //  if (_isMetric)
    //  {
    //    _expectedAreaData = _metricAreaData;
    //    _expectedStyleData = _customStyleData;
    //  }
    //  _leftHandNavigationPanelPage.ClickDrawingsLink();
    //  _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", xyPointCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    //private void DrawDefaultUnlinkedArea()
    //{
    //  PointCoords[] xyPointCoords = {
    //    new(85, 85),
    //    new(200, 85),
    //    new(200, 250),
    //    new(85, 250)
    //  };

    //  _expectedAreaData = _imperialAreaData;
    //  _expectedStyleData = _defaultStyleData;

    //  if (_isMetric)
    //  {
    //    _expectedAreaData = _metricAreaData;
    //    _expectedStyleData = _defaultStyleData;
    //  }
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", xyPointCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}
  }
}
