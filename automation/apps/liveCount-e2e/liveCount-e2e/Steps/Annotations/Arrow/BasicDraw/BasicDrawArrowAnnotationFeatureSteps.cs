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

namespace liveCount_e2e.Steps.Annotations.Arrow.BasicDraw
{
  [Binding]
  public class BasicDrawArrowAnnotationFeatureSteps
  {
    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _messageAnnotaionDetailsPanel;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Private Variables

    private ArrowHelper _arrowHelper;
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
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawArrowAnnotationFeatureSteps
     (
     ArrowHelper arrowHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     LC_AssertHelper assertHelper,
     ScenarioContext scenarioContext,
     WaitHelper waitHelper
     )
    {
      _arrowHelper = arrowHelper;
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[2];
      _updatedStyleData = common[21];
      _messageAnnotaionDetailsPanel = common[24];
    }

    #endregion Constructor

    #region Scenario: Draw an Arrow Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a arrow annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update style arrow properties > validate the annotation properties side panel
    /// 3. Copy and paste the arrow annotation on same drawing > validate the arrow annotation
    /// 4. Lock the arrow annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the arrow on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheArrowOnTheSameDrawing()
    {
      PointCoords[] deSelectArrowCoords = { new(150, 150) };
      PointCoords[] selectArrowCoords = { new(448, 275) };
      _updatedStyleData.fillColor = "#009AD9";
      _updatedStyleData.outlineColor = "#009AD9";
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 250, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [Then(@"the estimator locks the arrow annotation via the context menu")]
    public void ThenTheEstimatorLocksTheArrowAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws an arrow annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAnArrowAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectArrowCoords = { new(200, 85) };
      PointCoords[] deselectArrowCoords = { new(500, 500) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _arrowHelper.DrawArrowAnnotationOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectArrowCoords);
    }

    [When(@"the estimator updates the arrow style properties")]
    public void WhenTheEstimatorUpdatesTheArrowStyleProperties()
    {
      PointCoords[] selectArrowCoords = { new(200, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _arrowHelper.UpdateArrowAnnotationStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    #endregion Scenario: Draw an Arrow Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw an Arrow Annotation with on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a arrow annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the arrow annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the arrow annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the arrow on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheArrowOnADifferentDrawing()
    {
      PointCoords[] deSelectArrowCoords = { new(100, 100) };
      PointCoords[] selectArrowCoords = { new(325, 228) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationDetailsToolbarButton();
      _assertHelper.MessageAnnotaionDetailsPanelAssertHelper(_messageAnnotaionDetailsPanel);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [When(@"the estimator draws an arrow annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAnArrowAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectArrowCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _arrowHelper.DrawArrowAnnotationOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [When(@"the estimator resizes the arrow annotation")]
    public void WhenTheEstimatorResizesTheArrowAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 250, 300);
      PointCoords[] deSelectArrowCoords = { new(100, 100) };
      PointCoords[] selectMovedArrowCoords = { new(200, 300) };
      PointCoords[] selectArrowCoords = { new(200, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectMovedArrowCoords);
    }

    #endregion Scenario: Draw an Arrow Annotation with on custom layer and style, resize and copy paste

    #region Scenario: Draw an Arrow Annotation with polar mode and update Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a arrow annotation on custom layer and style with polar mode > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the arrow annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the arrow annotaiton > validate toaster message
    /// </summary>
    ///

    [Then(@"the estimator deletes the arrow annotation")]
    public void ThenTheEstimatorDeletesTheArrowAnnotation()
    {
      PointCoords deleteArrowCoords = new(250, 250);

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteArrowCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the arrow to a new location")]
    public void ThenTheEstimatorMovesTheArrowToANewLocation()
    {
      RectangleCoords boxInCoords = new(65, 65, 230, 120);
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectArrowCoords = { new(100, 100) };
      PointCoords[] selectArrowCoords = { new(182, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(boxInCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectArrowCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
    }

    [When(@"the estimator draws an arrow annotation on custom layer with custom style using polar mode")]
    public void WhenTheEstimatorDrawsAnArrowAnnotationOnCustomLayerWithCustomStyleUsingPolarMode()
    {
      PointCoords[] selectArrowCoords = { new(85, 85) };
      _customStyleData.fillColor = "#0000ff";
      _customStyleData.outlineColor = "#ff9900";
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _arrowHelper.DrawArrowAnnotationWithPolarMode();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [When(@"the estimator updates the arrow layer")]
    public void WhenTheEstimatorUpdatesTheArrowLayer()
    {
      PointCoords[] selectArrowCoords = { new(85, 85) };
      PointCoords[] deselectArrowCoords = { new(100, 100) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectArrowCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Draw an Arrow Annotation with polar mode and update Layer, Move and Delete Annotation
  }
}
