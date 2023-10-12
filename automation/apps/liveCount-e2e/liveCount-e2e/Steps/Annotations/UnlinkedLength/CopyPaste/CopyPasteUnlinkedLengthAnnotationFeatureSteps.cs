using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.CopyPaste
{
  [Binding]
  internal class CopyPasteUnlinkedLengthAnnotationFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    private CanvasContextMenuHelper _canvasContextMenuHelper;

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;

    private CanvasSetupHelper _canvasSetupHelper;

    private WaitHelper _waitHelper;

    private CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public CopyPasteUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      WaitHelper waitHelper,
      CanvasSetupHelper canvasSetupHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _waitHelper = waitHelper;
      _canvasSetupHelper = canvasSetupHelper;
    }

    [When(@"the estimator copy and pastes the annotation on the same drawing by context menu")]
    [When(@"the estimator copy and pastes the line highlighter annotation on same drawing")]
    [When(@"the estimator copy and pastes the freehand highlighter annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheAnnotationOnTheSameDrawingByContextMenu()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator copy and pastes the unlinked length annotation on different drawing")]
    [When(@"the estimator copy and pastes the line highlighter annotation on different drawing")]
    [When(@"the estimator copy and pastes the freehand highlighter annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheUnlinkedLengthAnnotationOnDifferentDrawing()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasDrawingDropdownPage.WaitForInvisibilityOfExpandedCanvasScaleDropdown();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
      _waitHelper.PowerNap("large");
    }
  }
}
