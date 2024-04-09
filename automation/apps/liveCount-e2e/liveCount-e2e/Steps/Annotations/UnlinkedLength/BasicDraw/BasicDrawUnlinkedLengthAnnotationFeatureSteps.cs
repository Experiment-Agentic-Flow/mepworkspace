using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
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
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    #endregion Common Annotation Data

    #region Length Data

    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
    private static LengthData _expected3SegmentLengthData;
    private static LengthData _expected1SegmentLengthData;
    private static LengthData _threeSegmentImperial;
    private static LengthData _oneSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static LengthData _oneSegmentMetric;
    #endregion Length Data

    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LC_AssertHelper _assertHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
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
     LC_AssertHelper assertHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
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
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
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
      _oneSegmentImperial = data[2];
      _oneSegmentMetric = data[4];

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

    [Then(@"the estimator validates the unlinked three segment length Annotation Properties Side Panel for (.*)")]
    public void ThenIValidateTheUnlinkedThreeSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      UnlinkedLength3SegmentPropertiesValidation();
    }

    [Then(@"the estimator deletes the custom style")]
    public void ThenTheEstimatorDeletesTheCustomStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.NavigateToStylePageDeleteStyleByName();
    }

    [Then(@"the estimator validates the unlinked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      UnlinkedLength3SegmentPropertiesValidation();
    }

    [When(@"the estimator draws one segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawOneSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      DrawUnlinkedLengthAnnotation(xyCoords);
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
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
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
      DrawUnlinkedLengthAnnotation(xyCoords);
    }
    private void DrawUnlinked3SegmentLengthAnnotationDefaultStyleLayer()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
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
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      DrawUnlinkedLengthAnnotation(xyCoords);
    }

    private void DrawUnlinkedLengthAnnotation(int[] xyCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }


  private void UnlinkedLength3SegmentPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
    }
  }
}
