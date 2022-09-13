using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Shouldly;
using MEP.automation.core.Values;

namespace liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw
{
  [Binding]
  class BasicDrawLinkedLengthAnnotationFeatureSteps
  {
 
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Annotation Properties Data - Imperial
    Imperial basicDrawImperial1Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial basicDrawImperial3Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    Imperial basicDrawImperial1SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];
    Imperial basicDrawImperial3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[3];

    //Annotation Properties Data - Metric
    Metric basicDrawMetric1Segment = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[0];
    Metric basicDrawMetric3Segment = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[1];
    Metric basicDrawMetric1SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];
    Metric basicDrawMetric3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[3];

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public BasicDrawLinkedLengthAnnotationFeatureSteps
    (
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerpage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      SettingsStyleHelper settingsStyleHelper,
      WaitHelper waitHelper
    )
    {
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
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
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked one segment length Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawImperial1Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawImperial1Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawImperial1Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawImperial1Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawImperial1Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawImperial1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawImperial1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawImperial1Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawMetric1Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawMetric1Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawMetric1Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawMetric1Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawMetric1Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawMetric1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawMetric1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawMetric1Segment.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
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
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked three segment length Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawImperial3Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawImperial3Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawImperial3Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawImperial3Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawImperial3Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawImperial3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawImperial3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawImperial3Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawMetric3Segment.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawMetric3Segment.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawMetric3Segment.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawMetric3Segment.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawMetric3Segment.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawMetric3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawMetric3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawMetric3Segment.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a one segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAOneSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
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
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked one segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      { 
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawImperial1SegmentCustomLayerStyle.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawMetric1SegmentCustomLayerStyle.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a three segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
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
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

    }

    [Then(@"the estimator validates the linked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      { 
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawImperial3SegmentCustomLayerStyle.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(basicDrawMetric3SegmentCustomLayerStyle.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
