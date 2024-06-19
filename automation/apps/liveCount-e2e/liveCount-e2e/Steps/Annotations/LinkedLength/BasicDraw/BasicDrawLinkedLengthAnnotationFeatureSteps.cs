using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw
{
  [Binding]
  internal class BasicDrawLinkedLengthAnnotationFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _expected1SegmentLengthData;
    private static LengthData _expected3SegmentLengthData;
    private static LengthData _oneSegmentImperial;
    private static LengthData _oneSegmentMetric;
    private static LengthData _threeSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HeaderPage _headerPage;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawLinkedLengthAnnotationFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      HeaderPage headerpage,
      LC_AssertHelper assertHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      UserSettingsPage userSettingsPage,
      WaitHelper waitHelper,
      ScenarioContext scenarioContext
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _expectedLinkState = common[13];
      _threeSegmentImperial = data[3];
      _threeSegmentMetric = data[5];
      _oneSegmentImperial = data[2];
      _oneSegmentMetric = data[4];
    }

    #endregion Constructor

    [Then(@"the estimator validates the linked one segment length Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthAnnotationPropertiesSidePanel()
    {
      LinkedLength1SegmentPropertiesValidation();
    }

    [Then(@"the estimator validates the linked three segment length Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthAnnotationPropertiesSidePanel()
    {
      LinkedLength3SegmentPropertiesValidation();
    }

    [When(@"the estimator activates polar mode then draws a one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorActivatesPolarModeThenDrawsAOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      Draw1SegmentLinkedLengthDefaultStylelayer();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator draws a one segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAOneSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      Draw1SegmentLinkedLengthCustomStylelayer();
    }

    [When(@"the estimator draws a three segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      Draw3SegmentLinkedLengthCustomStylelayer();
    }

    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
    [Given(@"the estimator draws one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      Draw1SegmentLinkedLengthDefaultStylelayer();
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      Draw3SegmentLinkedLengthDefaultStylelayer();
    }

    [When(@"the estimator locks the linked length annotation via the context menu")]
    public void WhenTheEstimatorLocksTheLinkedLengthAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicLinkedLengthAnnotation(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    [When(@"the estimator selects the annotation drawn with polar mode")]
    public void WhenTheEstimatorSelectsTheAnnotationDrawnWithPolarMode()
    {
      int[] xyCoords = { 245, 85 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords);
    }

    private void Draw1SegmentLinkedLengthCustomStylelayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _expected1SegmentLengthData = _oneSegmentImperial;
      _expectedStyleData = _customStyleData;

      if (_isMetric)
      {
        _expected1SegmentLengthData = _oneSegmentMetric;
        _expectedStyleData = _customStyleData;
      }
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicLinkedLengthAnnotation(xyCoords);
    }

    private void Draw1SegmentLinkedLengthDefaultStylelayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _expected1SegmentLengthData = _oneSegmentImperial;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expected1SegmentLengthData = _oneSegmentMetric;
        _expectedStyleData = _defaultStyleData;
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicLinkedLengthAnnotation(xyCoords);
    }

    private void Draw3SegmentLinkedLengthCustomStylelayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _customStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _customStyleData;
      }

      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicLinkedLengthAnnotation(xyCoords);
    }

    private void Draw3SegmentLinkedLengthDefaultStylelayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _defaultStyleData;
      }

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawBasicLinkedLengthAnnotation(xyCoords);
    }

    private void DrawBasicLinkedLengthAnnotation(int[] xyCoords)
    {
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void LinkedLength1SegmentPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected1SegmentLengthData);
    }

    private void LinkedLength3SegmentPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
    }
  }
}
