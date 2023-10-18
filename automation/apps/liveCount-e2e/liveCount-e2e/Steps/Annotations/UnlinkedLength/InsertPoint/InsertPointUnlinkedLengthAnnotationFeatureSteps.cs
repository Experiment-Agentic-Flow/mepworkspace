using liveCount_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.InsertPoint
{
  [Binding]
  internal class InsertPointUnlinkedLengthAnnotationFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private AnnotationProperties annotationPropertiesImperialInsertedPoint = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/InsertPoint/Imperial.json"))[0];
    private AnnotationProperties annotationPropertiesMetricInsertedPoint = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/InsertPoint/Metric.json"))[0];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[14];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public InsertPointUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasContextMenuHelper canvasContextMenuHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      CanvasAnnotationHelper canvasAnnotationHelper
      )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
    }

    #endregion Constructor

    [Then(@"the estimator inserts point to placed length run")]
    public void ThenTheEstimatorInsertsPointToPlacedLengthRun()
    {
      //coords to de-select existing annotation
      int[] xyCoords = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

      // coords to select annotation
      int[] xyCoords1 = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "addPoint");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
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
  }
}
