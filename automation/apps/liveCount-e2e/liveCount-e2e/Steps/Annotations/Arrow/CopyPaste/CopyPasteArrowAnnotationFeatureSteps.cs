using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.Arrow.CopyPaste
{
  [Binding]
    public sealed class CopyPasteArrowAnnotationFeatureSteps
    {
      //Coordinate Data
      CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
      CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];

      private CanvasContextMenuHelper _canvasContextMenuHelper;
      private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;

    public CopyPasteArrowAnnotationFeatureSteps
     (
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage
       )
      {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      }

    [When(@"the estimator copy and pastes the arrow annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheArrowAnnotationOnSameDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator copy and pastes the arrow annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheArrowAnnotationOnDifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
    }
  }
}
