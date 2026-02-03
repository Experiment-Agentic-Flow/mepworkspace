using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.RectangleData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffPageSteps.RectangleAnnotationSteps
{
  [Binding]
  public class RectangleAnnotationFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Rectangle Data

    private static RectangleData _areaPerimeterCalibratedScale;
    private static RectangleData _areaPerimeterImperial;
    private static RectangleData _areaPerimeterMetric;
    private static RectangleData _areaPerimeterScaleUpdateCanvas;
    private static RectangleData _resizedRectangleMetric;
    private static RectangleData _updatedDrawingPageScale;

    private static List<RectangleData> data = JsonConvert.DeserializeObject<List<RectangleData>>(File.ReadAllText(@"TestData/RectangleData/RectangleData.json"));

    #endregion Rectangle Data

    #region Default Drawing Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Default Drawing Data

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
    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private RectangleHelper _rectangleHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public RectangleAnnotationFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasContextMenuPage canvasContextMenuPage,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasScaleHelper canvasScaleHelper,
        CanvasToasterPage canvasToasterPage,
        CanvasSetupHelper canvasSetupHelper,
        DrawingsHelper drawingsHelper,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper,
        LC_AssertHelper assertHelper,
        RectangleHelper rectangleHelper,
        ScenarioContext scenarioContext
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleHelper = canvasScaleHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _assertHelper = assertHelper;
      _isMetric = scenarioContext.IsMetric();
      _rectangleHelper = rectangleHelper;
      InitializeData();
    }

    private void InitializeData()
    {
      _areaPerimeterImperial = data[0];
      _areaPerimeterMetric = data[1];
      _resizedRectangleMetric = data[2];
      _areaPerimeterScaleUpdateCanvas = data[3];
      _areaPerimeterCalibratedScale = data[4];
      _updatedDrawingPageScale = data[5];
      _expectedAnnotationType = common[11];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _updatedStyleData = common[21];
    }

    #endregion Constructor

    #region Scenario: Draw a Rectangle Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario tests the following functionality:
    /// 1. Draw a rectangle annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style rectangle properties > validate the annotation properties side panel
    /// 3. Copy and paste the rectangle annotation on same drawing > validate the note annotation
    /// 4. Lock the rectangle annotation via the context menu > validate the context menu
    /// </summary>
    ///

    [Then(@"the estimator copy and pastes the rectangle on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheRectangleOnTheSameDrawing()
    {
      PointCoords[] deSelectRectCoords = { new(500, 500) };
      PointCoords[] selectRectCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectRectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_areaPerimeterImperial);
    }

    [Then(@"the estimator locks the rectangle annotation via the context menu")]
    public void ThenTheEstimatorLocksTheRectangleAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a rectangle annotation on default layer with default style")]
    public void WhenIDrawARectangleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangleHelper.DrawRectangleOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator updates the rectangle style properties")]
    public void WhenTheEstimatorUpdatesTheRectangleStyleProperties()
    {
      _rectangleHelper.UpdateRectangleStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_areaPerimeterImperial);
    }

    #endregion Scenario: Draw a Rectangle Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a Rectangle Annotation with on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a rectangle annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the rectangle annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the rectangle annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the rectangle on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheRectangleOnADifferentDrawing()
    {
      PointCoords[] selectRectCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_resizedRectangleMetric);
    }

    [When(@"the estimator draws a rectangle annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangleAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _rectangleHelper.DrawRectangleOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator resizes the rectangle annotation")]
    public void WhenTheEstimatorResizesTheRectangleAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(207, 206, 300, 300);
      PointCoords[] deSelectRectCoords = { new(500, 500) };
      PointCoords[] selectRectCoords = { new(150, 150) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectRectCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.RectangleAssertHelper(_resizedRectangleMetric);
    }

    #endregion Scenario: Draw a Rectangle Annotation with on custom layer and style, resize and copy paste

    #region Scenario: Update Rectangle Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a rectangle annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the rectangle annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the rectangle annotaiton > validate toaster message
    /// </summary>
    ///
    [Then(@"the estimator deletes the rectangle annotation")]
    public void ThenTheEstimatorDeletesTheRectangleAnnotation()
    {
      int[] xyCoords = { -775, -255 };

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the rectangle to a new location")]
    public void ThenTheEstimatorMovesTheRectangleToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(125, 125, 300, 300);
      PointCoords[] deSelectRectCoords = { new(500, 500) };
      PointCoords[] selectRectCoords = { new(300, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectRectCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.RectangleAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator updates the rectangle layer")]
    public void WhenTheEstimatorUpdatesTheRectangleLayer()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };
      PointCoords[] deselectRectCoords = { new(300, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedLayer("Default");
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Update Rectangle Annotation Layer, Move and Delete Annotation

    #region Scenario: Draw Rectangle and update drawing scale

    [Then(@"estimator calibrates the drawings scale for rectangle")]
    public void ThenEstimatorCalibratesTheDrawingsScaleForRectangle()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };
      PointCoords[] deselectRectCoords = { new(400, 400) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.RectangleAssertHelper(_areaPerimeterCalibratedScale);
    }

    [Then(@"the estimator updates the drawing page scale for rectangle")]
    public void ThenTheEstimatorUpdatesTheDrawingPageScaleForRectangle()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };
      PointCoords[] deselectRectCoords = { new(500, 500) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectRectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.RectangleAssertHelper(_updatedDrawingPageScale);
    }

    [When(@"the estimator updates the canvas drawing scale for rectangle")]
    public void WhenTheEstimatorUpdatesTheCanvasDrawingScaleForRectangle()
    {
      PointCoords[] selectRectCoords = { new(125, 125) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.RectangleAssertHelper(_areaPerimeterScaleUpdateCanvas);
    }

    #endregion Scenario: Draw Rectangle and update drawing scale
  }
}
