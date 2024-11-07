//using liveCount_e2e.TestData.CommonAnnotationData;
//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.core.Helpers;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Split
//{
//  [Binding]
//  internal class SplitUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
//    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
//    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
//    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//    #endregion Canvas Coordinates Data

//    #region Common Annotation Data

//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
//    private CommonAnnotationData defaultStyleLayer = common[15];
//    private CommonAnnotationData type = common[17];
//    private CommonAnnotationData unLinked = common[14];
//    private CommonAnnotationData user = common[0];

//    #endregion Common Annotation Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData annotationPropertiesImperialSplitOnUnlinkedPointGroup1 = data[28];
//    private LengthData annotationPropertiesImperialSplitOnUnlinkedPointGroup2 = data[29];
//    private LengthData annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1 = data[30];
//    private LengthData annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2 = data[31];
//    private LengthData annotationPropertiesMetricSplitOnUnlinkedPointGroup1 = data[32];
//    private LengthData annotationPropertiesMetricSplitOnUnlinkedPointGroup2 = data[33];
//    private LengthData annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1 = data[34];
//    private LengthData annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2 = data[35];

//    #region Private Variables

//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public SplitUnlinkedLengthAnnotationFeatureSteps
//      (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasContextMenuHelper canvasContextMenuHelper,
//      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//      WaitHelper waitHelper
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator splits the run on interior point")]
//    public void ThenTheEstimatorSplitsTheRunOnInteriorPoint()
//    {
//      SplitAnnotationAtLocation(xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
//    }

//    [Then(@"the estimator splits the run on segment")]
//    public void ThenTheEstimatorSplitsTheRunOnSegment()
//    {
//      SplitAnnotationAtLocation(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
//    }

//    [Then(@"the estimator validates the first unlinked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the first unlinked length created by split on segment via the Annotation Properties Side Panel (.*)")]
//    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the second unlinked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy250CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          ;
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the second unlinked length created by split on segment via the Annotation Properties Side Panel (.*)")]
//    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy250CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    private void SplitAnnotationAtLocation(int xCoord, int yCoord)
//    {
//      int[] xyCoords1 = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
//      int[] xyCoords2 = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xCoord, yCoord, "split");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
//      _waitHelper.PowerNap("medium");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
//    }
//  }
//}
