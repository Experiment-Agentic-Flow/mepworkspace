using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData;
using MEP.automation.core.Helper;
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

namespace liveCount_e2e.Steps.AnnotationsPageSteps.UnlinkedLengthAnnotationSteps
{
  [Binding]
  class UnlinkedLengthAnnotationFeatureSteps
  {
    //Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];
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

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private HeaderPage _headerPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;

    public UnlinkedLengthAnnotationFeatureSteps
      (
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper,
      SettingsStyleHelper settingsStyleHelper,
      HeaderPage headerpage,
      CanvasLayerHelper canvasLayerHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper
      )

     {
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _settingsStyleHelper = settingsStyleHelper;
      _headerPage = headerpage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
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


  }
}
