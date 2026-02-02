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

namespace liveCount_e2e.Steps.Annotations.LineHighlighter.BasicDraw
{
  [Binding]
  public class BasicDrawLineHighlighterFeatureSteps
  {
    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleLayer = common[16];
    private CommonAnnotationData _defaultStyleLayer = common[15];
    private CommonAnnotationData _type = common[7];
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
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HighlighterHelper _highlighterHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawLineHighlighterFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     HighlighterHelper highlighterHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _highlighterHelper = highlighterHelper;
      _assertHelper = assertHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Draw a line highlighter Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a line highlighter annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style line highlighter properties > validate the annotation properties side panel
    /// 3. Copy and paste the line highlighter annotation on same drawing > validate the note annotation
    /// 4. Lock the line highlighter annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the line highlighter on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheLineHighlighterOnTheSameDrawing()
    {
      PointCoords[] deSelectHighlighterCoords = { new(500, 500) };
      PointCoords[] selectPastedHighlighterCoords = { new(645, 525) };
      PointCoords[] selectSourceHighlighterCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceHighlighterCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectHighlighterCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedHighlighterCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "30", "35%");
    }

    [Then(@"the estimator locks the line highlighter annotation via the context menu")]
    public void ThenTheEstimatorLocksTheLineHighlighterAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a line highlighter annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsALineHighlighterAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectHighlighterCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _highlighterHelper.DrawLineHighlighterOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "20", "60%");
    }

    [When(@"the estimator updates the line highlighter style properties")]
    public void WhenTheEstimatorUpdatesTheLineHighlighterStyleProperties()
    {
      _highlighterHelper.UpdateHighlighterStyleProperties();
      _assertHelper.HighlighterAssertHelper(_defaultStyleLayer, _type, "30", "35%");
    }

    #endregion Scenario: Draw a line highlighter Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a line highlighter Annotation with on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a line highlighter annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the line highlighter annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the line highlighter annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the line highlighter on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheLineHighlighterOnADifferentDrawing()
    {
      PointCoords[] selectSourceHighlighterCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceHighlighterCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "5", "60%");
    }

    [When(@"the estimator draws a line highlighter annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsALineHighlighterAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectHighlighterCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _highlighterHelper.DrawLineHighlighterOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "5", "60%");
    }

    [When(@"the estimator resizes the line highlighter annotation")]
    public void WhenTheEstimatorResizesTheLineHighlighterAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(300, 85, 300, 300);
      PointCoords[] deSelectHighlighterCoords = { new(500, 500) };
      PointCoords[] selectHighlighterCoords = { new(100, 280) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectHighlighterCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "5", "60%");
    }

    #endregion Scenario: Draw a line highlighter Annotation with on custom layer and style, resize and copy paste

    #region Update line highlighter Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the polygon annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the polygon annotaiton > validate toaster message
    /// </summary>

    [Then(@"the estimator deletes the line highlighter annotation")]
    public void ThenTheEstimatorDeletesTheLineHighlighterAnnotation()
    {
      int[] xyCoords = { -775, -255 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the line highlighter to a new location")]
    public void ThenTheEstimatorMovesTheLineHighlighterToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectHighlighterMoved = { new(300, 300) };
      PointCoords[] selectHighlighter = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectHighlighter);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectHighlighterMoved);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(_type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [When(@"the estimator draws a line highlighter annotation on custom layer with custom style using polar mode")]
    public void WhenTheEstimatorDrawsALineHighlighterAnnotationOnCustomLayerWithCustomStyleUsingPolarMode()
    {
      PointCoords[] selectHighlighterCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _highlighterHelper.DrawLineHighlighterWithPolarMode();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectHighlighterCoords);
      _assertHelper.HighlighterAssertHelper(_customStyleLayer, _type, "5", "60%");
    }

    [When(@"the estimator updates the line highlighter layer")]
    public void WhenTheEstimatorUpdatesTheLineHighlighterLayer()
    {
      PointCoords[] selectHighlighterCoords = { new(85, 85) };
      PointCoords[] deselectHighlighterCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectHighlighterCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectHighlighterCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectHighlighterCoords);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Update line highlighter Annotation Layer, Move and Delete Annotation
  }
}
