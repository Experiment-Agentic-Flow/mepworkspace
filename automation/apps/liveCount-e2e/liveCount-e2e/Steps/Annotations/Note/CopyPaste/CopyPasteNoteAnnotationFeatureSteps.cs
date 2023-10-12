using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Note.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Note.CopyPaste
{
  [Binding]
  class CopyPasteNoteAnnotationFeatureSteps
  {
    #region Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    Common annotationPropertiesNote = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/Note/BasicDraw/Common.json"))[0];
    #endregion

    #region Private Variables
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;
    #endregion

    #region Constructor
    public CopyPasteNoteAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }
    #endregion


    [When(@"the estimator copy and pastes the note annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheNoteAnnotationOnSameDrawing()
    {
      int[] xyCoordsOutsideAnnotation = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsOutsideAnnotation);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator copy and pastes the note annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheNoteAnnotationOnDifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
    }

  }
}
