//using liveCount_e2e.Helper;
//using liveCount_e2e.Pages.Header;
//using liveCount_e2e.TestData.CommonAnnotationData;
//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Values;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using MEP.automation.settings.Pages;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using System.Threading;
//using TechTalk.SpecFlow;

//namespace liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw
//{
//  [Binding]
//  internal class BasicDrawLinkedLengthAnnotationFeatureSteps
//  {
//    #region Common Annotation Data

//    private static CommonAnnotationData _customStyleData;
//    private static CommonAnnotationData _defaultStyleData;
//    private static CommonAnnotationData _expectedAnnotationType;
//    private static CommonAnnotationData _expectedFillColorData;
//    private static CommonAnnotationData _expectedLayerData;
//    private static CommonAnnotationData _expectedLineColorData;
//    private static CommonAnnotationData _expectedLineStyleData;
//    private static CommonAnnotationData _expectedLinkState;
//    private static CommonAnnotationData _expectedOutlineColorData;
//    private static CommonAnnotationData _expectedStrokeWidthData;
//    private static CommonAnnotationData _expectedStyleData;
//    private static CommonAnnotationData _expectedTransparencyData;
//    private static CommonAnnotationData _expectedUserNameData;
//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

//    #endregion Common Annotation Data

//    #region Length Data

//    private static LengthData _expected1SegmentLengthData;
//    private static LengthData _expected3SegmentLengthData;
//    private static LengthData _expectedAddToRun1SegmentLengthData;
//    private static LengthData _oneAddToRunSegmentImperial;
//    private static LengthData _oneSegmentImperial;
//    private static LengthData _oneSegmentMetric;
//    private static LengthData _threeSegmentImperial;
//    private static LengthData _threeSegmentMetric;
//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

//    #endregion Length Data

//    #region Private Variables

//    private LC_AssertHelper _assertHelper;
//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
//    private CanvasSetupHelper _canvasSetupHelper;
//    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private HeaderPage _headerPage;
//    private bool _isMetric;
//    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
//    private UserSettingsPage _userSettingsPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public BasicDrawLinkedLengthAnnotationFeatureSteps
//    (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasContextMenuHelper canvasContextMenuHelper,
//      CanvasSetupHelper canvasSetupHelper,
//      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
//      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
//      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
//      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//      HeaderPage headerpage,
//      LC_AssertHelper assertHelper,
//      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
//      UserSettingsPage userSettingsPage,
//      WaitHelper waitHelper,
//      ScenarioContext scenarioContext
//    )
//    {
//      _assertHelper = assertHelper;
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _canvasSetupHelper = canvasSetupHelper;
//      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
//      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _headerPage = headerpage;
//      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
//      _userSettingsPage = userSettingsPage;
//      _waitHelper = waitHelper;
//      _isMetric = scenarioContext.IsMetric();
//      _defaultStyleData = common[15];
//      _customStyleData = common[16];
//      _expectedAnnotationType = common[17];
//      _expectedLinkState = common[13];
//      _threeSegmentImperial = data[3];
//      _threeSegmentMetric = data[5];
//      _oneSegmentImperial = data[2];
//      _oneSegmentMetric = data[4];
//      _oneAddToRunSegmentImperial = data[0];
//    }

//    #endregion Constructor

//    public void LinkedGeneralPropertiesValidation()
//    {
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLayerData);
//      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedUserNameData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedFillColorData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedOutlineColorData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineColorData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineStyleData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStrokeWidthData);
//      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedTransparencyData);
//      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
//    }

//    public void LinkedLengthIncreasedByAddToRunValidation()
//    {
//      _assertHelper.LengthAnnotationAssertHelper(_expectedAddToRun1SegmentLengthData);
//    }

//    [Then(@"the estimator validates the linked one segment length Annotation Properties Side Panel")]
//    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthAnnotationPropertiesSidePanel()
//    {
//      PointCoords[] selectCoords = { new(85, 85) };
//      PointCoords[] deselectCoords = { new(500, 500) };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
//      LinkedLength1SegmentPropertiesValidation();
//    }

//    [Then(@"the estimator validates the linked three segment length Annotation Properties Side Panel")]
//    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthAnnotationPropertiesSidePanel()
//    {
//      LinkedGeneralPropertiesValidation();
//      LinkedLength3SegmentPropertiesValidation();
//    }

//    [When(@"the estimator activates polar mode then draws a one segment linked length annotation on default layer with default style")]
//    public void WhenTheEstimatorActivatesPolarModeThenDrawsAOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
//    {
//      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//      _leftHandNavigationPanelPage.ClickSettingsLink();
//      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
//      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
//      Thread.Sleep(5000);
//      _headerPage.ClickGoBackLink();
//      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
//      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      Draw1SegmentLinkedLengthDefaultStylelayer();
//      _waitHelper.PowerNap("medium");
//      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
//    }

//    [When(@"the estimator draws a one segment linked length annotation on custom layer with custom style")]
//    public void WhenTheEstimatorDrawsAOneSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
//    {
//      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//      _leftHandNavigationPanelPage.ClickDrawingsLink();
//      Draw1SegmentLinkedLengthCustomStylelayer();
//    }

//    [When(@"the estimator draws a three segment linked length annotation on custom layer with custom style")]
//    public void WhenTheEstimatorDrawsAThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
//    {
//      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//      _leftHandNavigationPanelPage.ClickDrawingsLink();
//      Draw3SegmentLinkedLengthCustomStylelayer();
//    }

//    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
//    [Given(@"the estimator draws one segment linked length annotation on default layer with default style")]
//    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
//    {
//      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//      Draw1SegmentLinkedLengthDefaultStylelayer();
//    }

//    [When(@"the estimator draws three segment linked length annotation on default layer with default style")]
//    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
//    {
//      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//      Draw3SegmentLinkedLengthDefaultStylelayer();
//    }

//    //[When(@"the estimator locks the linked length annotation via the context menu")]
//    //public void WhenTheEstimatorLocksTheLinkedLengthAnnotationViaTheContextMenu()
//    //{
//    //  PointCoords[] drawCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
//    //  PointCoords[] selectCoords = { new(200, 85) };
//    //  PointCoords[] deselectCoords = { new(500, 500) };
//    //  _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//    //  DrawBasicLinkedLengthAnnotation(drawCoords);
//    //  _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
//    //  _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
//    //  _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
//    //}

//    [When(@"the estimator selects the annotation drawn with polar mode")]
//    public void WhenTheEstimatorSelectsTheAnnotationDrawnWithPolarMode()
//    {
//      PointCoords[] selectCoords = { new(245, 85) };
//      PointCoords[] deselectCoords = { new(400, 400) };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
//      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
//    }

//    private void Draw1SegmentLinkedLengthCustomStylelayer()
//    {
//      PointCoords[] xyPointCoords = {
//        new(85, 85),
//        new(200, 200)
//      };

//      _expected1SegmentLengthData = _oneSegmentImperial;
//      _expectedStyleData = _customStyleData;

//      if (_isMetric)
//      {
//        _expected1SegmentLengthData = _oneSegmentMetric;
//        _expectedStyleData = _customStyleData;
//      }
//      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      DrawBasicLinkedLengthAnnotation(xyPointCoords);
//    }

//    private void Draw1SegmentLinkedLengthDefaultStylelayer()
//    {
//      PointCoords[] xyPointCoords = {
//        new(85, 85),
//        new(200, 200)
//      };

//      _expected1SegmentLengthData = _oneSegmentImperial;
//      _expectedStyleData = _defaultStyleData;

//      if (_isMetric)
//      {
//        _expected1SegmentLengthData = _oneSegmentMetric;
//        _expectedStyleData = _defaultStyleData;
//      }

//      DrawBasicLinkedLengthAnnotation(xyPointCoords);
//    }

//    private void Draw3SegmentLinkedLengthCustomStylelayer()
//    {
//      PointCoords[] xyPointCoords = {
//        new(85, 85),
//        new(100, 85),
//        new(200, 85),
//        new(250, 85)
//      };

//      _expected3SegmentLengthData = _threeSegmentImperial;
//      _expectedStyleData = _customStyleData;
//      _expectedLayerData = _customStyleData;
//      _expectedUserNameData = _customStyleData;
//      _expectedFillColorData = _customStyleData; ;
//      _expectedOutlineColorData = _customStyleData;
//      _expectedLineColorData = _customStyleData;
//      _expectedLineStyleData = _customStyleData;
//      _expectedStrokeWidthData = _customStyleData;
//      _expectedTransparencyData = _customStyleData;

//      if (_isMetric)
//      {
//        _expected3SegmentLengthData = _threeSegmentMetric;
//        _expectedStyleData = _customStyleData;
//        _expectedLayerData = _customStyleData;
//        _expectedUserNameData = _customStyleData;
//        _expectedFillColorData = _customStyleData;
//        _expectedOutlineColorData = _customStyleData;
//        _expectedLineColorData = _customStyleData;
//        _expectedLineStyleData = _customStyleData;
//        _expectedStrokeWidthData = _customStyleData;
//        _expectedTransparencyData = _customStyleData;
//      }

//      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      DrawBasicLinkedLengthAnnotation(xyPointCoords);
//    }

//    private void Draw3SegmentLinkedLengthDefaultStylelayer()
//    {
//      PointCoords[] xyPointCoords = {
//        new(85, 85),
//        new(100, 85),
//        new(200, 85),
//        new(250, 85)
//      };

//      _expected3SegmentLengthData = _threeSegmentImperial;
//      _expectedAddToRun1SegmentLengthData = _oneAddToRunSegmentImperial;
//      _expectedStyleData = _defaultStyleData;
//      _expectedLayerData = _defaultStyleData;
//      _expectedUserNameData = _defaultStyleData;
//      _expectedFillColorData = _defaultStyleData;
//      _expectedOutlineColorData = _defaultStyleData;
//      _expectedLineColorData = _defaultStyleData;
//      _expectedLineStyleData = _defaultStyleData;
//      _expectedStrokeWidthData = _defaultStyleData;
//      _expectedTransparencyData = _defaultStyleData;

//      if (_isMetric)
//      {
//        _expected3SegmentLengthData = _threeSegmentMetric;
//        _expectedStyleData = _defaultStyleData;
//        _expectedLayerData = _defaultStyleData;
//        _expectedUserNameData = _defaultStyleData;
//        _expectedFillColorData = _defaultStyleData;
//        _expectedOutlineColorData = _defaultStyleData;
//        _expectedLineColorData = _defaultStyleData;
//        _expectedLineStyleData = _defaultStyleData;
//        _expectedStrokeWidthData = _defaultStyleData;
//        _expectedTransparencyData = _defaultStyleData;
//      }

//      DrawBasicLinkedLengthAnnotation(xyPointCoords);
//    }

//    private void DrawBasicLinkedLengthAnnotation(PointCoords[] xyPointCoords)
//    {
//      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }

//    private void LinkedLength1SegmentPropertiesValidation()
//    {
//      _assertHelper.LengthAnnotationAssertHelper(_expected1SegmentLengthData);
//    }

//    private void LinkedLength3SegmentPropertiesValidation()
//    {
//      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
//    }
//  }
//}
