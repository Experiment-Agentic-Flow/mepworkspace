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

namespace liveCount_e2e.Steps.Annotations.Pen.BasicDraw
{
  [Binding]
  internal class BasicDrawPenFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _annotationTypeData;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private PenHelper _penHelper;
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawPenFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasToasterPage canvasToasterPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasLayerHelper canvasLayerHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     PenHelper penHelper,
     LC_AssertHelper assertHelper,
     ScenarioContext scenarioContext,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasToasterPage = canvasToasterPage;
      _penHelper = penHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _annotationTypeData = common[23];
      _updatedStyleData = common[21];
      _typeData = common[6];
    }

    #endregion Constructor

    #region Scenario: Draw a pen annotation on default layer and style, update style, copy paste and lock annotation

    [When(@"the estimator draws a pen annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAPenAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _penHelper.DrawPenAnnotationOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _assertHelper.PenToolAssertHelper(_defaultStyleData, _annotationTypeData, "0%");
    }

    [When(@"the estimator updates the pen style properties")]
    public void WhenTheEstimatorUpdatesThePenStyleProperties()
    {
      _penHelper.UpdatePenAnnotationStyleProperties();
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationTypeData, "0%");
    }

    [Then(@"the estimator copy and pastes the pen annotation on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesThePenAnnotationOnTheSameDrawing()
    {
      PointCoords[] deselectPenAnnotationCoords = { new(400, 400) };
      PointCoords[] selectPastedPenAnnotationCoords = { new(330, 330) };
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPenAnnotationCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedPenAnnotationCoords);
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationTypeData, "0%");
    }

    [Then(@"the estimator locks the pen annotation via the context menu")]
    public void ThenTheEstimatorLocksThePenAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    #endregion Scenario: Draw a pen annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a pen annotation annotation on custom layer and style, copy paste on different drawing

    [When(@"the estimator draws a pen annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPenAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _penHelper.DrawPenAnnotationOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _assertHelper.PenToolAssertHelper(_customStyleData, _annotationTypeData, "0%");
    }

    [Then(@"the estimator copy and pastes the pen annotation on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesThePenAnnotationOnADifferentDrawing()
    {
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "paste");
      _assertHelper.PenToolAssertHelper(_customStyleData, _annotationTypeData, "0%");
    }

    #endregion Scenario: Draw a pen annotation annotation on custom layer and style, copy paste on different drawing

    #region Scenario: Update pen annotation Layer, Move and Delete Annotation

    [When(@"the estimator updates the pen annotation layer")]
    public void WhenTheEstimatorUpdatesThePenAnnotationLayer()
    {
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };
      PointCoords[] deselectPenAnnotationCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPenAnnotationCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPenAnnotationCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPenAnnotationCoords);
      Assert.Equal(_customStyleData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(_customStyleData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(_annotationTypeData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [Then(@"the estimator moves the pen annotation to a new location")]
    public void ThenTheEstimatorMovesThePenAnnotationToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);
      PointCoords[] deselectPenAnnotationCoords = { new(500, 500) };
      PointCoords[] selectPenAnnotationMovedCoords = { new(300, 300) };
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPenAnnotationCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPenAnnotationMovedCoords);
      Assert.Equal(_customStyleData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(_customStyleData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(_annotationTypeData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [Then(@"the estimator deletes the pen annotation annotation")]
    public void ThenTheEstimatorDeletesThePenAnnotationAnnotation()
    {
      PointCoords deletePenAnnotationCoords = new(250, 250);

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePenAnnotationCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    #endregion Scenario: Update pen annotation Layer, Move and Delete Annotation

  }
}
