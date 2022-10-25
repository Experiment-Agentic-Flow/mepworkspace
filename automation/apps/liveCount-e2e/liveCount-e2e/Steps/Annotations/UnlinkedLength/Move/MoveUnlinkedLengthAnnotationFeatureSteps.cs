using liveCount_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Move
{
  [Binding]
  class MoveUnlinkedLengthAnnotationFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Annotation Properties Data - Imperial
    AnnotationProperties annotationPropertiesImperial3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[3];
    AnnotationProperties annotationPropertiesImperialStartPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Imperial.json"))[0];
    AnnotationProperties annotationPropertiesImperialInteriorPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Imperial.json"))[1];
    AnnotationProperties annotationPropertiesImperialEndPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Imperial.json"))[2];

    //Annotation Properties Data - Metric
    AnnotationProperties annotationPropertiesMetric3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText("TestData/UnlinkedLength/BasicDraw/Metric.json"))[3];
    AnnotationProperties annotationPropertiesMetricStartPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Metric.json"))[0];
    AnnotationProperties annotationPropertiesMetricInteriorPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Metric.json"))[1];
    AnnotationProperties annotationPropertiesMetricEndPointMoved = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Move/Metric.json"))[2];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public MoveUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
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
  }
}
