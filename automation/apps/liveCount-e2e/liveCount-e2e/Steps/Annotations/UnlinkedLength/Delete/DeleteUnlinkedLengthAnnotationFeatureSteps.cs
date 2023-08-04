using liveCount_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Delete
{
  [Binding]
  internal class DeleteUnlinkedLengthAnnotationFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    private CanvasContextMenuHelper _canvasContextMenuHelper;

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    //Annotation Properties Data - Imperial
    private AnnotationProperties deletedPointUnlinkedLengthImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Delete/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    private AnnotationProperties deletedPointUnlinkedLengthMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Delete/Metric.json"))[0];

    private CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public DeleteUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the unlinked length with deleted point via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithDeletedPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(deletedPointUnlinkedLengthImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(deletedPointUnlinkedLengthImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(deletedPointUnlinkedLengthImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(deletedPointUnlinkedLengthMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(deletedPointUnlinkedLengthMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(deletedPointUnlinkedLengthMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator deletes a single point in length run by context menu")]
    public void WhenTheEstimatorDeletesASinglePointInLengthRunByContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "delete");
    }

    [When(@"the estimator deletes a single point in length run by shortcut key")]
    public void WhenTheEstimatorDeletesASinglePointInLengthRunByShortcutKey()
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
    }
  }
}
