using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit.Sdk;

namespace liveCount_e2e.Steps.Annotations.Arrow.CopyPaste
{
  [Binding]
    public sealed class CopyPasteArrowAnnotationFeatureSteps
    {
      //Coordinate Data
      CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
      CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];

      private CanvasContextMenuHelper _canvasContextMenuHelper;
      private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
      private WaitHelper _waitHelper;

    public CopyPasteArrowAnnotationFeatureSteps
     (
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      WaitHelper waitHelper
       )
      {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _waitHelper = waitHelper;
      }

    [When(@"the estimator copy and pastes the arrow annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheArrowAnnotationOnSameDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator copy and pastes the arrow annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheArrowAnnotationOnDifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
      _waitHelper.PowerNap("large");
    }
  }
}
