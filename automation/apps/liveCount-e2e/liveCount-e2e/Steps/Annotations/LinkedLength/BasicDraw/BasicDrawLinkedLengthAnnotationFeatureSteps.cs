using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using Shouldly;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;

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
    Imperial imperialCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial imperialDefaultLayerStyle= JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];
    Imperial imperialLinked1Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[3];
    Imperial imperialLinked3Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[4];

    //Annotation Properties Data - Metric
    Imperial metricCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[0];
    Imperial metricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[1];
    Imperial metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];
    Imperial metricLinked1Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[3];
    Imperial metricLinked3Segment = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[4];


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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(imperialDefaultLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(imperialDefaultLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(imperialCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(imperialCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(imperialCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(imperialLinked1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(imperialLinked1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(imperialLinked1Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(metricDefaultLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(metricDefaultLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(metricCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(metricCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(metricCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(metricLinked1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(metricLinked1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(metricLinked1Segment.totalSegments);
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(imperialDefaultLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(imperialDefaultLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(imperialCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(imperialCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(imperialCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(imperialLinked3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(imperialLinked3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(imperialLinked3Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(metricDefaultLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(metricDefaultLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(metricCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(metricCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(metricCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(metricLinked3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(metricLinked3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(metricLinked3Segment.totalSegments);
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(imperialCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(imperialCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(imperialCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(imperialCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(imperialCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(imperialLinked1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(imperialLinked1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(imperialLinked1Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(metricCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(metricCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(metricCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(metricCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(metricCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(metricLinked1Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(metricLinked1Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(metricLinked1Segment.totalSegments);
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
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(imperialCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(imperialCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(imperialCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(imperialCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(imperialCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(imperialLinked3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(imperialLinked3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(imperialLinked3Segment.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(metricCustomLayerStyle.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(metricCustomLayerStyle.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(metricCommonTestValues.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(metricCommonTestValues.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(metricCommonTestValues.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(metricLinked3Segment.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(metricLinked3Segment.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(metricLinked3Segment.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
