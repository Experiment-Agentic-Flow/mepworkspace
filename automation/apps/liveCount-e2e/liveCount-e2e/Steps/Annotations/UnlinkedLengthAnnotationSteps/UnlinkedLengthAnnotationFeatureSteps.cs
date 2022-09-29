using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.AnnotationsPageSteps.UnlinkedLengthAnnotationSteps
{
  [Binding]
  class UnlinkedLengthAnnotationFeatureSteps
  {
    // Toaster Message Text
    CanvasToasterMessages invalidMergeOnSameAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[0];

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Annotation Properties Data
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    AnnotationProperties annotationPropertiesMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[3];
    AnnotationProperties annotationPropertiesImperial3Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[4];
    AnnotationProperties annotationPropertiesMetric3Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[5];
    AnnotationProperties annotationPropertiesImperial1SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[6];
    AnnotationProperties annotationPropertiesMetric1SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[7];
    AnnotationProperties annotationPropertiesImperial3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[8];
    AnnotationProperties annotationPropertiesMetric3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[9];
    AnnotationProperties annotationPropertiesImperialInsertedPoint = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[10];
    AnnotationProperties annotationPropertiesMetricInsertedPoint = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[11];
    AnnotationProperties annotationPropertiesImperialUnlinkedLengthAddToRun1Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[12];
    AnnotationProperties annotationPropertiesMetricUnlinkedLengthAddToRun1Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[13];
    AnnotationProperties annotationPropertiesImperial1Undo = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[14];
    AnnotationProperties annotationPropertiesMetric1Undo = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[15];
    AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedPointGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[16];
    AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedPointGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[17];
    AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedPointGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[18];
    AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedPointGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[19];
    AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[20];
    AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[21];
    AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[22];
    AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[23];
    AnnotationProperties annotationPropertiesImperialUnlinkedLengthMerge = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[24];
    AnnotationProperties annotationPropertiesMetricUnlinkedLengthMerge = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[25];
    AnnotationProperties annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[26];
    AnnotationProperties annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[27];
    AnnotationProperties annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[28];
    AnnotationProperties annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[29];
    AnnotationProperties annotationPropertiesImperialCancelUnlinkedAdders = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[30];
    AnnotationProperties annotationPropertiesMetricCancelUnlinkedAdders = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[31];
    AnnotationProperties annotationPropertiesImperialCancelUnlinkedElevation = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[32];
    AnnotationProperties annotationPropertiesMetricCancelUnlinkedElevation = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[33];
    AnnotationProperties annotationPropertiesImperialStartPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[34];
    AnnotationProperties annotationPropertiesImperialInteriorPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[35];
    AnnotationProperties annotationPropertiesImperialEndPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[36];
    AnnotationProperties annotationPropertiesMetricStartPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[37];
    AnnotationProperties annotationPropertiesMetricInteriorPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[38];
    AnnotationProperties annotationPropertiesMetricEndPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[39];
    AnnotationProperties annotationPropertiesUnlinkedUncountedPoint = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[40];
    AnnotationProperties annotationPropertiesImperialUnlinkedUncountedSegment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[41];
    AnnotationProperties annotationPropertiesMetricUnlinkedUncountedSegment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[42];
    AnnotationProperties annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[43];
    AnnotationProperties annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[44];
    
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;

    public UnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerpage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      SettingsStyleHelper settingsStyleHelper,
      UserSettingsHelper userSettingsHelper,
      WaitHelper waitHelper
      )
     {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws one segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawOneSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked one segment length Annotation Properties Side Panel for (.*)")]
    public void ThenIValidateTheUnlinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetric.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked three segment length Annotation Properties Side Panel for (.*)")]
    public void ThenIValidateTheUnlinkedThreeSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial3Segment.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial3Segment.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial3Segment.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial3Segment.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperial3Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial3Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperial3Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric3Segment.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric3Segment.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric3Segment.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric3Segment.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetric3Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric3Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetric3Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetric3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a one segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAOneSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked one segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedOneSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial1SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetric1SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break; 
      }
    }

    [When(@"the estimator draws a three segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }


    [Then(@"the estimator deletes the custom style")]
    public void ThenTheEstimatorDeletesTheCustomStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.DeleteStyleByName();
    }

    [Then(@"the estimator inserts point to placed length run")]
    public void ThenTheEstimatorInsertsPointToPlacedLengthRun()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "addPoint");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the unlinked length with inserted point by the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithInsertedPointByTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialInsertedPoint.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialInsertedPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialInsertedPoint.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricInsertedPoint.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricInsertedPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricInsertedPoint.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator activates add to run by context menu")]
    public void WhenTheEstimatorActivatesAddToRunByContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "addToRun");
    }

    [When(@"the estimator draws additional segment")]
    public void WhenTheEstimatorDrawsAdditionalSegment()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the Annotation Properties Side Panel for (.*) unlinked length increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForUnlinkedLengthIncreasedByAddToRun(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure"); ;
          break;
      }
    }

    [When(@"the estimator activates add to run by shortcut key")]
    public void WhenTheEstimatorActivatesAddToRunByShortcutKey()
    {
      int[] xyCoords = {
        // add to Run Coordinates
        xy300CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord,
      };
      int[] xyCoords2 = {
        // Coordinates to Select Annotation
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _canvasKeyboardShortcutsHelper.AddToRunDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleAndRemainsInActiveDraw()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
    }

    [When(@"the estimator performs undo of last placed point by context menu")]
    public void WhenTheEstimatorPerformsUndoOfLastPlacedPointByContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "undo");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUndoPerformedByUndoViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial1Undo.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial1Undo.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial1Undo.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial1Undo.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperial1Undo.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial1Undo.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperial1Undo.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial1Undo.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric1Undo.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric1Undo.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric1Undo.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric1Undo.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetric1Undo.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric1Undo.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetric1Undo.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial1Undo.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator performs undo of last placed point by shortcut key")]
    public void WhenTheEstimatorPerformsUndoOfLastPlacedPointByShortcutKey()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _canvasKeyboardShortcutsHelper.UndoDefaultKeyboardShortcut();
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator splits the run on interior point")]
    public void ThenTheEstimatorSplitsTheRunOnInteriorPoint()
    {
      int[] xyCoords = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
    }

    [Then(@"the estimator validates the first unlinked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the second unlinked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator splits the run on segment")]
    public void ThenTheEstimatorSplitsTheRunOnSegment()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy300CanvasCoordinates.yCoord,
      };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the first unlinked length created by split on segment via the Annotation Properties Side Panel (.*)")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the second unlinked length created by split on segment via the Annotation Properties Side Panel (.*)")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws two separate unlinked length runs on default layer with default style")]
    public void WhenTheEstimatorDrawsTwoSeparateUnlinkedLengthRunsOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord
      };
      int[] xyCoords2 = {
        //start xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator merges the two separate unlinked length annotation groups")]
    public void ThenTheEstimatorMergesTheTwoSeparateUnlinkedLengthAnnotationGroups()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the merged unlinked length Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMergedUnlinkedLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator launches then cancels annotation merge")]
    public void ThenTheEstimatorLaunchesThenCancelsAnnotationMerge()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _canvasSnackbarPage.ClickSnackbarCancelButton();
    }

    [Then(@"the estimator validates the first unlinked length via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
    int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the second unlinked length via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator merges the length annotation into itself")]
    public void ThenTheEstimatorMergesTheLengthAnnotationIntoItself()
    {
      int[] xyCoords = {
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord,
      };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the toaster message")]
    public void ThenTheEstimatorValidatesTheToasterMessage()
    {
      Assert.Equal(invalidMergeOnSameAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator copy and pastes the annotation on the same drawing by context menu")]
    public void WhenTheEstimatorCopyAndPastesTheAnnotationOnTheSameDrawingByContextMenu()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByShortcutKey(string adderValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy with Adder
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy with Adder
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByContextMenu(string adderValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy with Adder
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy with Adder
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithAddersContextMenu(adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }


    [Then(@"the estimator validates the unlinked length with adders via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithAddersViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }

      int[] xyCoords1 = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }

      int[] xyCoords2 = {
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;
        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheContextMenu(string elevationValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy with Adder
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy with Adder
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithElevationContextMenu(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheShortcutKey(string elevationValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy with Adder
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy with Adder
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }


    [Then(@"the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithElevationViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;
          
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator moves the annotation to a new location by its (.*)")]
    public void WhenTheEstimatorMovesTheAnnotationToANewLocationByIts(string point)
    {
      int[] startXyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord
      };
      int[] movedStartPoint = {
        xy85CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord
      };
      int[] interiorXyCoords = {
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord
      };
      int[] movedInteriorPoint = {
       xy100CanvasCoordinates.xCoord,
       xy150CanvasCoordinates.yCoord
      };
      int[] endXyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord
      };
      int[] movedEndPoint = {
        xy250CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord
      };

      switch (point)
      {
        case "start":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(startXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedStartPoint);
          break;
        case "interior":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(interiorXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedInteriorPoint);
          break;
        case "end":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(endXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedEndPoint);
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        case "Imperial (feet, inches)|interior":
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments()); ;
          break; 
        case "Imperial (feet, inches)|end":
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        case "Metric (centimeters, meters)|start":
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        case "Metric (centimeters, meters)|interior":
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        case "Metric (centimeters, meters)|end":
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length drawn on custom layer and style via Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthDrawnOnCustomLayerAndStyleViaAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;  
        case "Imperial (feet, inches)|interior":
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;  
        case "Imperial (feet, inches)|end":
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 
        case "Metric (centimeters, meters)|start":
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;
        case "Metric (centimeters, meters)|interior":
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;  
        case "Metric (centimeters, meters)|end":
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;  
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator uncounts one point by default shortcut key")]
    public void ThenTheEstimatorUncountsOnePointByDefaultShortcutKey()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsShiftLeftClick(xyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the unlinked length with uncounted point via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUncountedPointViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial3Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesUnlinkedUncountedPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperial3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric3Segment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesUnlinkedUncountedPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetric3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"estimator uncounts one segment by default shortcut key")]
    public void ThenEstimatorUncountsOneSegmentByDefaultShortcutKey()
    {
      int[] xyCoords = {
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsShiftLeftClick(xyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }


    [Then(@"the estimator validates the unlinked length with uncounted segment via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUncountedSegmentViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialUnlinkedUncountedSegment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialUnlinkedUncountedSegment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialUnlinkedUncountedSegment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricUnlinkedUncountedSegment.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricUnlinkedUncountedSegment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricUnlinkedUncountedSegment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator uncounts one point by annotation properties")]
    public void ThenTheEstimatorUncountsOnePointByAnnotationProperties()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator uncounts one segment via annotation properties")]
    public void ThenTheEstimatorUncountsOneSegmentViaAnnotationProperties()
    {
      int[] xyCoords = {
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with uncounted points")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithUncountedPoints()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyDown();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasKeyboardShortcutsHelper.UncountDefaultShortcutKeyUp();
    }

    [Then(@"the estimator validates the unlinked length with all uncounted points via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithAllUncountedPointsViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
          break; 

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break; 

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
