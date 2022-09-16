using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData;
<<<<<<< HEAD:automation/apps/liveCount-e2e/liveCount-e2e/Steps/AnnotationsPageSteps/UnlinkedLengthAnnotationSteps/UnlinkedLengthAnnotationFeatureSteps.cs
=======
using MEP.automation.core.Helpers;
>>>>>>> develop:automation/apps/liveCount-e2e/liveCount-e2e/Steps/Annotations/UnlinkedLengthAnnotationSteps/UnlinkedLengthAnnotationFeatureSteps.cs
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using MEP.automation.core.Helpers;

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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperial.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetric.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetric.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial3Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial3Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial3Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial3Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial3Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperial3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial3Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric3Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric3Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric3Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetric3Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric3Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetric3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric3Segment.totalSegments);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial1SegmentCustomLayerStyle.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric1SegmentCustomLayerStyle.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialInsertedPoint.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialInsertedPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialInsertedPoint.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricInsertedPoint.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricInsertedPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricInsertedPoint.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialUnlinkedLengthAddToRun1Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricUnlinkedLengthAddToRun1Segment.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial1Undo.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial1Undo.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial1Undo.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial1Undo.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial1Undo.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial1Undo.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperial1Undo.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial1Undo.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric1Undo.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric1Undo.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric1Undo.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetric1Undo.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric1Undo.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric1Undo.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetric1Undo.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric1Undo.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator splits the run on segment")]
    public void ThenTheEstimatorSplitsTheRunOnSegment()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialUnlinkedLengthMerge.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricUnlinkedLengthMerge.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
      _canvasToasterPage.ReturnTextToasterMessageBox().ShouldBe(invalidMergeOnSameAnnotation.toasterMessage);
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.adders);
          break;
        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.adders);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesImperialCancelUnlinkedAdders.adders);
          break;
        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesMetricCancelUnlinkedAdders.adders);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesImperialCancelUnlinkedElevation.elevation);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField().ShouldBe(annotationPropertiesMetricCancelUnlinkedElevation.elevation);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialStartPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialStartPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialStartPointMoved.totalSegments);
          break;
        case "Imperial (feet, inches)|interior":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalSegments);
          break;
        case "Imperial (feet, inches)|end":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialEndPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialEndPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialEndPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|start":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricStartPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricStartPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricStartPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|interior":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|end":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricEndPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricEndPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricEndPointMoved.totalSegments);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length drawn on custom layer and style via Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthDrawnOnCustomLayerAndStyleViaAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialStartPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialStartPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialStartPointMoved.totalSegments);
          break;
        case "Imperial (feet, inches)|interior":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialInteriorPointMoved.totalSegments);
          break;
        case "Imperial (feet, inches)|end":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialEndPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialEndPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialEndPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|start":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricStartPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricStartPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricStartPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|interior":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricInteriorPointMoved.totalSegments);
          break;
        case "Metric (centimeters, meters)|end":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricEndPointMoved.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricEndPointMoved.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricEndPointMoved.totalSegments);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperial3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesUnlinkedUncountedPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperial3Segment.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetric3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesUnlinkedUncountedPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetric3Segment.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialUnlinkedUncountedSegment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialUnlinkedUncountedSegment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialUnlinkedUncountedSegment.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricUnlinkedUncountedSegment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricUnlinkedUncountedSegment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricUnlinkedUncountedSegment.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesImperialUnlinked3SegmentRunUncountedPoints.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(annotationPropertiesMetricUnlinked3SegmentRunUncountedPoints.totalSegments);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox().ShouldBe(false);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
