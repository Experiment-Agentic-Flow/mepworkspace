using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.BasicDraw
{
  [Binding]
  internal class BasicDrawAreaAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Scale Data

    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

    #region Area Annotation Data

    private static AreaAnnotationData _areaPerimeterCalibratedScale;
    private static AreaAnnotationData _areaPerimeterImperial;
    private static AreaAnnotationData _areaPerimeterImperialPolar;
    private static AreaAnnotationData _areaPerimeterMetric;
    private static AreaAnnotationData _areaPerimeterScaleUpdateCanvas;
    private static AreaAnnotationData _resizedAreaMetric;
    private static AreaAnnotationData _updatedDrawingPageScale;
    private static List<AreaAnnotationData> areaAnnotationData = JsonConvert.DeserializeObject<List<AreaAnnotationData>>(File.ReadAllText(@"TestData/AreaAnnotationData/AreaAnnotationData.json"));

    #endregion Area Annotation Data

    #region Private Variables

    private AreaHelper _areaHelper;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawAreaAnnotationFeatureSteps
     (
     AreaHelper areaHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     LC_AssertHelper assertHelper,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasScaleHelper canvasScaleHelper,
     CanvasToasterPage canvasToasterPage,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     ScenarioContext scenarioContext,
     CanvasContextMenuPage canvasContextMenuPage,
     WaitHelper waitHelper
     )
    {
      _areaHelper = areaHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasScaleHelper = canvasScaleHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _waitHelper = waitHelper;
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _expectedAnnotationType = common[1];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _updatedStyleData = common[21];
      _areaPerimeterImperial = areaAnnotationData[0];
      _areaPerimeterMetric = areaAnnotationData[1];
      _resizedAreaMetric = areaAnnotationData[2];
      _areaPerimeterScaleUpdateCanvas = areaAnnotationData[3];
      _areaPerimeterCalibratedScale = areaAnnotationData[4];
      _updatedDrawingPageScale = areaAnnotationData[5];
      _areaPerimeterImperialPolar = areaAnnotationData[6];
    }

    #endregion Constructor

    #region Scenario: Draw a Unlinked Area Annotation on default layer and style, update style, copy paste and lock annotation

    [Then(@"the estimator copy and pastes the area on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheAreaOnTheSameDrawing()
    {
      PointCoords[] deSelectAreaCoords = { new(500, 500) };
      PointCoords[] selectAreaCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAreaCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperial);
    }

    [Then(@"the estimator locks the area annotation via the context menu")]
    public void ThenTheEstimatorLocksTheAreaAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawUnlinkedAreaOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator updates the area style properties")]
    public void WhenTheEstimatorUpdatesTheAreaStyleProperties()
    {
      _areaHelper.UpdateAreaStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperial);
    }

    #endregion Scenario: Draw a Unlinked Area Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a Unlinked Area Annotation with on custom layer and style, resize and copy paste

    [Then(@"the estimator copy and pastes the area on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheAreaOnADifferentDrawing()
    {
      PointCoords[] selectPolygonCoords = { new(540, 515) };
      PointCoords[] deSelectPolygonCoords = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_resizedAreaMetric);
    }

    [When(@"the estimator draws a unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _areaHelper.DrawUnlinkedAreaOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator resizes the area annotation")]
    public void WhenTheEstimatorResizesTheAreaAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectPolyCoords = { new(150, 150) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _assertHelper.AreaAssertHelper(_resizedAreaMetric);
    }

    #endregion Scenario: Draw a Unlinked Area Annotation with on custom layer and style, resize and copy paste

    #region Scenario : Update Unlinked Area Annotation Layer, Move and Delete Annotation

    [Then(@"the estimator deletes the area annotation")]
    public void ThenTheEstimatorDeletesTheAreaAnnotation()
    {
      int[] xyCoords = { -775, -255 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the area to a new location")]
    public void ThenTheEstimatorMovesTheAreaToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(150, 150, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectPolyCoords = { new(300, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _assertHelper.AreaAssertHelper(_areaPerimeterMetric);
    }

    [Then(@"the estimator moves the unlinked area to a new location")]
    public void ThenTheEstimatorMovesTheUnlinkedAreaToANewLocation()
    {
    }

    [When(@"the estimator updates the area layer")]
    public void WhenTheEstimatorUpdatesTheAreaLayer()
    {
      PointCoords[] selectPolyCoords = { new(150, 150) };
      PointCoords[] deselectPolyCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPolyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario : Update Unlinked Area Annotation Layer, Move and Delete Annotation

    #region Scenario : Draw Unlinked Area with polar mode and update drawing scale

    [Then(@"estimator calibrates the drawings scale for the area annotation")]
    public void ThenEstimatorCalibratesTheDrawingsScaleForTheAreaAnnotation()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.AreaAssertHelper(_areaPerimeterCalibratedScale);
    }

    [Then(@"the estimator updates the drawing page scale for the area annotation")]
    public void ThenTheEstimatorUpdatesTheDrawingPageScaleForTheAreaAnnotation()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };
      PointCoords[] deselectAreaCoords = { new(350, 350) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.AreaAssertHelper(_updatedDrawingPageScale);
    }

    [When(@"the estimator draws a unlinked area annotation on default layer with default style using polar mode")]
    public void WhenTheEstimatorDrawsAUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyleUsingPolarMode()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawUnlinkedAreaWithPolarMode();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperialPolar);
    }

    [When(@"the estimator updates the canvas drawing scale for the area annotation")]
    public void WhenTheEstimatorUpdatesTheCanvasDrawingScaleForTheAreaAnnotation()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };
      PointCoords[] deselectAreaCoords = { new(350, 350) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _assertHelper.AreaAssertHelper(_areaPerimeterScaleUpdateCanvas);
    }

    #endregion Scenario : Draw Unlinked Area with polar mode and update drawing scale

    #region Scenario : Draw Linked Area Annotation

    [Then(@"the estimator deletes the linked area annotation")]
    public void ThenTheEstimatorDeletesTheLinkedAreaAnnotation()
    {
      int[] xyCoords = { -775, -255 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("Takeoff annotation is linked to an item in Estimating. Please unlink first or delete the item from Estimating", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws a Linked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _areaHelper.DrawLinkedAreaOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator draws a Linked area annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawLinkedAreaOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator draws a Linked area annotation on default layer with default style using polar mode")]
    public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyleUsingPolarMode()
    {
      PointCoords[] selectAreaCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _areaHelper.DrawLinkedAreaWithPolarMode();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.AreaAssertHelper(_areaPerimeterImperialPolar);
    }

    #endregion Scenario : Draw Linked Area Annotation
  }
}
