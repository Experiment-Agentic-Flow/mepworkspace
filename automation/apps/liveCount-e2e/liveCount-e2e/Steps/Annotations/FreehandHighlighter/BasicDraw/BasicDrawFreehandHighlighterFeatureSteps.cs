using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.FreehandHighlighter.BasicDraw
{
  [Binding]
  internal class BasicDrawFreehandHighlighterFeatureSteps
  {
    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleLayer = common[16];
    private CommonAnnotationData _defaultStyleLayer = common[15];
    private CommonAnnotationData _type = common[6];
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private FreehandHighlighterHelper _freehandHighlighterHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawFreehandHighlighterFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     FreehandHighlighterHelper freehandHighlighterHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _freehandHighlighterHelper = freehandHighlighterHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Draw a freehand highlighter annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a freehand highlighter annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style freehand highlighter properties > validate the annotation properties side panel
    /// 3. Copy and paste the freehand highlighter annotation on same drawing > validate the note annotation
    /// 4. Lock the freehand highlighter annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the freehand highlighter on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheFreehandHighlighterOnTheSameDrawing()
    {
      PointCoords[] deselectFreehandHighlighterCoords = { new(400, 400) };
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighterCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectFreehandHighlighterCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighterCoords);
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectFreehandHighlighterCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "paste");
      _waitHelper.PowerNap("medium");
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "35", "40%");
    }

    [Then(@"the estimator locks the freehand highlighter annotation via the context menu")]
    public void ThenTheEstimatorLocksTheFreehandHighlighterAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a freehand highlighter annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _freehandHighlighterHelper.DrawFreehandHighlighterOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "10", "60%");
    }

    [When(@"the estimator updates the freehand highlighter style properties")]
    public void WhenTheEstimatorUpdatesTheFreehandHighlighterStyleProperties()
    {
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };
      PointCoords[] deselectFreehandHighlighterCoords = { new(500, 500) };

      _freehandHighlighterHelper.UpdateFreehandHighlighterStyleProperties();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectFreehandHighlighterCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectFreehandHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "35", "40%");
    }

    #endregion Scenario: Draw a freehand highlighter annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a freehand highlighter Annotation with on custom layer and style and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a freehand highlighter annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Copy and Paste the freehand highlighter annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the freehand highlighter on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheFreehandHighlighterOnADifferentDrawing()
    {
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighterCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "paste");
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "10", "60%");
    }

    [When(@"the estimator draws a freehand highlighter annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _freehandHighlighterHelper.DrawFreehandHighlighterOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "10", "60%");
    }

    #endregion Scenario: Draw a freehand highlighter Annotation with on custom layer and style and copy paste

    #region Scenario: Update freehand highlighter Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a freehand highlighter annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the freehand highlighter annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the freehand highlighter annotaiton > validate toaster message
    /// </summary>

    [Then(@"the estimator deletes the freehand highlighter annotation")]
    public void ThenTheEstimatorDeletesTheFreehandHighlighterAnnotation()
    {
      PointCoords deleteFreehandHighlighterCoords = new(250, 250);

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteFreehandHighlighterCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the freehand highlighter to a new location")]
    public void ThenTheEstimatorMovesTheFreehandHighlighterToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);
      PointCoords[] deselectFreehandHighlighterCoords = { new(500, 500) };
      PointCoords[] selectFreehandHighlighterMoved = { new(300, 300) };
      PointCoords[] selectFreehandHighlighter = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectFreehandHighlighter);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectFreehandHighlighterCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectFreehandHighlighterMoved);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(_type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [When(@"the estimator updates the freehand highlighter layer")]
    public void WhenTheEstimatorUpdatesTheFreehandHighlighterLayer()
    {
      PointCoords[] selectFreehandHighlighterCoords = { new(85, 85) };
      PointCoords[] deselectFreehandHighlighterCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectFreehandHighlighterCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectFreehandHighlighterCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectFreehandHighlighterCoords);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Update freehand highlighter Annotation Layer, Move and Delete Annotation
  }
}
