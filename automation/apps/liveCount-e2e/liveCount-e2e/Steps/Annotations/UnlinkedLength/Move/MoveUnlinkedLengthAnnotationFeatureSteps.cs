//using liveCount_e2e.TestData.CommonAnnotationData;
//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Move
//{
//  [Binding]
//  internal class MoveUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
//    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
//    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//    #endregion Canvas Coordinates Data

//    #region Common Annotation Data

//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
//    private CommonAnnotationData customStyleLayer = common[16];
//    private CommonAnnotationData defaultStyleLayer = common[15];

//    #endregion Common Annotation Data

//    #region Length Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData annotationPropertiesImperialEndPointMoved = data[20];
//    private LengthData annotationPropertiesImperialInteriorPointMoved = data[19];
//    private LengthData annotationPropertiesImperialStartPointMoved = data[18];
//    private LengthData annotationPropertiesMetricEndPointMoved = data[23];
//    private LengthData annotationPropertiesMetricInteriorPointMoved = data[22];
//    private LengthData annotationPropertiesMetricStartPointMoved = data[21];

//    #endregion Length Data

//    #region Private Variables

//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

//    #endregion Private Variables

//    #region Constructor

//    public MoveUnlinkedLengthAnnotationFeatureSteps
//      (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the unlinked length Annotation Properties Side Panel for (.*) and (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
//    {
//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());

//      switch (unitOfMeasure + "|" + point)
//      {
//        case "Imperial (feet, inches)|start":
//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Imperial (feet, inches)|interior":
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Imperial (feet, inches)|end":
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|start":
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|interior":
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|end":
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked length drawn on custom layer and style via Annotation Properties Side Panel for (.*) and (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthDrawnOnCustomLayerAndStyleViaAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
//    {
//      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());

//      switch (unitOfMeasure + "|" + point)
//      {
//        case "Imperial (feet, inches)|start":

//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Imperial (feet, inches)|interior":
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Imperial (feet, inches)|end":
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|start":
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricStartPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|interior":
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricInteriorPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)|end":
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricEndPointMoved.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator moves the annotation to a new location by its (.*)")]
//    public void WhenTheEstimatorMovesTheAnnotationToANewLocationByIts(string point)
//    {
//      int[] startXyCoords = {
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        xy85CanvasCoordinates.xCoord,
//        xy150CanvasCoordinates.yCoord
//      };

//      int[] interiorXyCoords = {
//        xy100CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        xy100CanvasCoordinates.xCoord,
//        xy150CanvasCoordinates.yCoord
//      };

//      int[] endXyCoords = {
//        xy250CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        xy250CanvasCoordinates.xCoord,
//        xy150CanvasCoordinates.yCoord
//      };

//      switch (point)
//      {
//        case "start":
//          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(startXyCoords);
//          break;

//        case "interior":
//          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(interiorXyCoords);
//          break;

//        case "end":
//          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(endXyCoords);
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }
//  }
//}
