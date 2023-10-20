using liveCount_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Split
{
  [Binding]
  internal class SplitUnlinkedLengthAnnotationFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<AnnotationProperties> imperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Split/Imperial.json"));
    private static List<AnnotationProperties> metric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Split/Metric.json"));
    private AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedPointGroup1 = imperial[0];
    private AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedPointGroup2 = imperial[1];
    private AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1 = imperial[2];
    private AnnotationProperties annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2 = imperial[3];
    private AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedPointGroup1 = metric[0];
    private AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedPointGroup2 = metric[1];
    private AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1 = metric[2];
    private AnnotationProperties annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2 = metric[3];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public SplitUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator splits the run on interior point")]
    public void ThenTheEstimatorSplitsTheRunOnInteriorPoint()
    {
      SplitAnnotationAtLocation(xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
    }

    [Then(@"the estimator splits the run on segment")]
    public void ThenTheEstimatorSplitsTheRunOnSegment()
    {
      SplitAnnotationAtLocation(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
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
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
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
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup1.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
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
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedPointGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedPointGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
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
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialSplitOnUnlinkedSegmentGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricSplitOnUnlinkedSegmentGroup2.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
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

    private void SplitAnnotationAtLocation(int xCoord, int yCoord)
    {
      int[] xyCoords1 = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords2 = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
    }
  }
}
