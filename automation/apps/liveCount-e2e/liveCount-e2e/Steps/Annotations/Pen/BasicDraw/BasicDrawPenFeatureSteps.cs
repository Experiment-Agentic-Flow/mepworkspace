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
    private static CommonAnnotationData _annotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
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
     CanvasSetupHelper canvasSetupHelper,
     PenHelper penHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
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
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _penHelper = penHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _annotationType = common[23];
      _updatedStyleData = common[21];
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
      _assertHelper.PenToolAssertHelper(_defaultStyleData, _annotationType);
    }

    [When(@"the estimator updates the pen style properties")]
    public void WhenTheEstimatorUpdatesThePenStyleProperties()
    {
      _penHelper.UpdatePenAnnotationStyleProperties();
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationType);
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
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationType);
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
      _assertHelper.PenToolAssertHelper(_customStyleData, _annotationType);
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
      _assertHelper.PenToolAssertHelper(_customStyleData, _annotationType);
    }

    #endregion Scenario: Draw a pen annotation annotation on custom layer and style, copy paste on different drawing

  }
}
