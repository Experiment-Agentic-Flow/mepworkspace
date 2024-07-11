using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedLengthAnnotationFeatureSteps
  {

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _expectedLayerData;
    private static CommonAnnotationData _expectedUserNameData;
    private static CommonAnnotationData _expectedFillColorData;
    private static CommonAnnotationData _expectedOutlineColorData;
    private static CommonAnnotationData _expectedLineColorData;
    private static CommonAnnotationData _expectedLineStyleData;
    private static CommonAnnotationData _expectedStrokeWidthData;
    private static CommonAnnotationData _expectedTransparencyData;

    #endregion Common Annotation Data

    #region Length Data

    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
    private static LengthData _expected3SegmentLengthData;
    private static LengthData _expected1SegmentLengthData;
    private static LengthData _expectedAddToRun1SegmentLengthData;
    private static LengthData _threeSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static LengthData _oneAddToRunSegmentImperial;

    #endregion Length Data

    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LC_AssertHelper _assertHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;
    private bool _isMetric;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedLengthAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper,
     ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _expectedLinkState = common[14];
      _threeSegmentImperial = data[3];
      _threeSegmentMetric = data[5];
      _oneAddToRunSegmentImperial = data[0];
    }

    #endregion Constructor

    [Then(@"the estimator validates the unlinked one segment length Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the unlinked one segment length on old drawing revision for '([^']*)'")]
    public void ThenIValidateTheUnlinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected1SegmentLengthData);
    }

    [Then(@"the estimator validates the unlinked three segment length Annotation Properties Side Panel")]
    public void ThenIValidateTheUnlinkedThreeSegmentLengthAnnotationPropertiesSidePanel()
    {
      UnlinkedGeneralPropertiesValidation();
      UnlinkedLength3SegmentPropertiesValidation();
    }

    [Then(@"the estimator deletes the custom style")]
    public void ThenTheEstimatorDeletesTheCustomStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.NavigateToStylePageDeleteStyleByName();
    }

    [Then(@"the estimator validates the unlinked three segment length drawn on custom layer and style on the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanel()
    {
      UnlinkedGeneralPropertiesValidation();
      UnlinkedLength3SegmentPropertiesValidation();
    }

    [When(@"the estimator draws one segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawOneSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 200)
      };

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawUnlinkedLengthAnnotation(xyPointCoords);
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      DrawUnlinked3SegmentLengthAnnotationDefaultStyleLayer();
    }

    [When(@"the estimator draws a three segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      DrawUnlinked3SegmentLengthAnnotationCustomStyleLayer();
    }

    private void DrawUnlinked3SegmentLengthAnnotationCustomStyleLayer()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85)
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _customStyleData;
      _expectedLayerData = _customStyleData;
      _expectedUserNameData = _customStyleData;
      _expectedFillColorData = _customStyleData;
      _expectedOutlineColorData = _customStyleData;
      _expectedLineColorData = _customStyleData;
      _expectedLineStyleData = _customStyleData;
      _expectedStrokeWidthData = _customStyleData;
      _expectedTransparencyData = _customStyleData;


      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _customStyleData;
        _expectedLayerData = _customStyleData;
        _expectedUserNameData = _customStyleData;
        _expectedFillColorData = _customStyleData;
        _expectedOutlineColorData = _customStyleData;
        _expectedLineColorData = _customStyleData;
        _expectedLineStyleData = _customStyleData;
        _expectedStrokeWidthData = _customStyleData;
        _expectedTransparencyData = _customStyleData;
      }

      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawUnlinkedLengthAnnotation(xyPointCoords);
    }
    private void DrawUnlinked3SegmentLengthAnnotationDefaultStyleLayer()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85)
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedAddToRun1SegmentLengthData = _oneAddToRunSegmentImperial;
      _expectedStyleData = _defaultStyleData;
      _expectedLayerData = _defaultStyleData;
      _expectedUserNameData = _defaultStyleData;
      _expectedFillColorData = _defaultStyleData;
      _expectedOutlineColorData = _defaultStyleData;
      _expectedLineColorData = _defaultStyleData;
      _expectedLineStyleData = _defaultStyleData;
      _expectedStrokeWidthData = _defaultStyleData;
      _expectedTransparencyData = _defaultStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _defaultStyleData;
        _expectedLayerData = _defaultStyleData;
        _expectedUserNameData = _defaultStyleData;
        _expectedFillColorData = _defaultStyleData;
        _expectedOutlineColorData = _defaultStyleData;
        _expectedLineColorData = _defaultStyleData;
        _expectedLineStyleData = _defaultStyleData;
        _expectedStrokeWidthData = _defaultStyleData;
        _expectedTransparencyData = _defaultStyleData;
      }
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void DrawUnlinkedLengthAnnotation(PointCoords[] xyPointCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void UnlinkedGeneralPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLayerData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedUserNameData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedFillColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedOutlineColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineStyleData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStrokeWidthData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedTransparencyData);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState); ;
    }

    private void UnlinkedLength3SegmentPropertiesValidation()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
    }

    public void UnlinkedLengthIncreasedByAddToRunValidation()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expectedAddToRun1SegmentLengthData);
    }
  }
}
