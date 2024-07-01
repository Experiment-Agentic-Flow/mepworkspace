using liveCount_e2e.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;


namespace liveCount_e2e.Steps.Annotations.Dimension.CopyPaste
{
  [Binding]
  class CopyPasteDimensionAnnotationFeatureSteps
  {

    #region Data

    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy130CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[24];
    CanvasCoordinates xy155CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[25];

    #endregion Data

    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;

    #endregion Private Variables

    #region Constructor
    public CopyPasteDimensionAnnotationFeatureSteps
     (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper
     )

    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
    }
    #endregion Constructor

    [When(@"the estimator copy and pastes the dimension annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheDimensionAnnotationOnSameDrawing()
    {
      int[] xyCoordsOutsideAnnotation = { xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord };
      // xyCoordsSelectAnnotation coordinates are no longer valid in the case of adding new features in the context menu. Pasting the annotation will be done in the middle of the pasting feature from the context menu.
      int[] xyCoordsSelectAnnotation = { xy130CanvasCoordinates.xCoord, xy155CanvasCoordinates.yCoord };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsOutsideAnnotation);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsOutsideAnnotation);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);
    }

    [When(@"the estimator copy and pastes the dimension annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheDimensionAnnotationOnDifferentDrawing()
    {
      int[] xyCoordsOutsideAnnotation = { xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      // xyCoordsSelectAnnotation coordinates are no longer valid in the case of adding new features in the context menu. Pasting the annotation will be done in the middle of the pasting feature from the context menu.
      int[] xyCoordsSelectAnnotation = { xy130CanvasCoordinates.xCoord, xy155CanvasCoordinates.yCoord };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsOutsideAnnotation);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);

    }
  }
}
