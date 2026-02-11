using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.NoteData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Note.BasicDraw
{
  [Binding]
  internal class BasicDrawNoteAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleLayer = common[16];
    private CommonAnnotationData _defaultStyleLayer = common[15];
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Note Data

    private static List<NoteData> data = JsonConvert.DeserializeObject<List<NoteData>>(File.ReadAllText(@"TestData/NoteData/NoteData.json"));
    private NoteData _customNoteProperties = data[1];
    private NoteData _defaultNoteProperties = data[0];
    private NoteData _defaultNotePropertiesCustomText = data[2];
    private NoteData _defaultStyleCustomTransparency = data[3];

    #endregion Note Data

    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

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
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private NoteHelper _noteHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawNoteAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     HeaderPage headerPage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     NoteHelper noteHelper,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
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
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _noteHelper = noteHelper;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Draw a note annotation with custom text on default layer and style

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a note annotation on the default layer with default style > validate the note annotation
    /// 2. Update the note style properties > validate the note annotation
    /// 3. Copy and paste the note annotation on the same drawing > validate the note annotation
    /// 4. Lock the note annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the note on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheNoteOnTheSameDrawing()
    {
      PointCoords[] deSelectNoteCoords = { new(250, 250) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectNoteCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 200, "paste");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.NoteAssertHelper(_defaultStyleLayer, _customNoteProperties);
    }

    [Then(@"the estimator locks the note annotation via the context menu")]
    public void ThenTheEstimatorLocksTheNoteAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a note annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsANoteAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _noteHelper.DrawNote("default");
      _assertHelper.NoteAssertHelper(_defaultStyleLayer, _defaultNoteProperties);
    }

    [When(@"the estimator updates the note style properties")]
    public void WhenTheEstimatorUpdatesTheNoteStyleProperties()
    {
      PointCoords[] selectNoteCoords = { new(80, 85) };
      PointCoords[] deselectNoteCoords = { new(300, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectNoteCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _noteHelper.UpdateNoteStyleProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectNoteCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.NoteAssertHelper(_defaultStyleLayer, _customNoteProperties);
    }

    #endregion Scenario: Draw a note annotation with custom text on default layer and style

    #region Scenario: Draw a note annotation with custom text on custom layer and style

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a note annotation on the custom layer with default style > validate the note annotation
    /// 2. Update the note text via side panel > validate the note annotation
    /// 3. Copy and paste the note annotation on a different drawing > validate the note annotation
    /// </summary>

    [Then(@"the estimator copy and pastes the note on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheNoteOnADifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.NoteAssertHelper(_customStyleLayer, _defaultNotePropertiesCustomText);
    }

    [When(@"the estimator draws a note annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsANoteAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _noteHelper.DrawNote("custom");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.NoteAssertHelper(_customStyleLayer, _defaultStyleCustomTransparency);
    }

    [When(@"the estimator updates the note text")]
    public void WhenTheEstimatorUpdatesTheNoteText()
    {
      _noteHelper.UpdateExistingNoteTextSidePanel();
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.NoteAssertHelper(_customStyleLayer, _defaultNotePropertiesCustomText);
    }

    #endregion Scenario: Draw a note annotation with custom text on custom layer and style

    #region Scenario: Update the note layer and move the note to a new location

    /// <summary>
    /// This scenario tests the following functionality:
    /// 1. Draw a note annotation on the custom layer with default style > validate the note annotation
    /// 2. Update the note Layer via side panel > validate the note annotation
    /// 3. Move the note anotation to a new location  > validate the note annotation
    /// 4. Note is deleted > validate the toaster message
    /// </summary>
    ///

    [Then(@"the estimator deletes the annotation")]
    public void ThenTheEstimatorDeletesTheAnnotation()
    {
      int[] xyCoords = { -425, 95 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the note to a new location")]
    public void ThenTheEstimatorMovesTheNoteToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 500, 500);
      PointCoords[] selectNoteCoords = { new(500, 500) };
      PointCoords[] deSelectNoteCoords = { new(300, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectNoteCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    [When(@"the estimator updates the note layer")]
    public void WhenTheEstimatorUpdatesTheNoteLayer()
    {
      PointCoords[] selectNoteCoords = { new(85, 85) };
      PointCoords[] deselectNoteCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectNoteCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectNoteCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      Assert.Equal(_defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Update the note layer and move the note to a new location
  }
}
