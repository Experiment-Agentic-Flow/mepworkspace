using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.PolygonData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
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

namespace liveCount_e2e.Steps.Annotations.Polygon.BasicDraw
{
  [Binding]
  internal class BasicDrawPolygonAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Polygon Data

    private static PolygonData _areaPerimeterCalibratedScale;
    private static PolygonData _areaPerimeterImperial;
    private static PolygonData _areaPerimeterImperialPolar;
    private static PolygonData _areaPerimeterMetric;
    private static PolygonData _areaPerimeterScaleUpdateCanvas;
    private static PolygonData _resizedPolygonMetric;
    private static PolygonData _updatedDrawingPageScale;
    private static List<PolygonData> areaPerimeter = JsonConvert.DeserializeObject<List<PolygonData>>(File.ReadAllText(@"TestData/PolygonData/PolygonData.json"));

    #endregion Polygon Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Scale Data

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
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private PolygonHelper _polygonHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawPolygonAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasScaleHelper canvasScaleHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     PolygonHelper polygonHelper,
     ScenarioContext scenarioContext,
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
      _canvasScaleHelper = canvasScaleHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _polygonHelper = polygonHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[9];
      _areaPerimeterImperial = areaPerimeter[0];
      _areaPerimeterMetric = areaPerimeter[1];
      _updatedStyleData = common[21];
      _resizedPolygonMetric = areaPerimeter[2];
      _areaPerimeterImperialPolar = areaPerimeter[3];
      _areaPerimeterScaleUpdateCanvas = areaPerimeter[4];
      _areaPerimeterCalibratedScale = areaPerimeter[5];
      _updatedDrawingPageScale = areaPerimeter[6];
    }

    #endregion Constructor

    #region Scenario : Draw a Polygon Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style polygon properties > validate the annotation properties side panel
    /// 3. Copy and paste the polygon annotation on same drawing > validate the note annotation
    /// 4. Lock the polygon annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the polygon on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesThePolygonOnTheSameDrawing()
    {
      PointCoords[] deSelectPolygonCoords = { new(500, 500) };
      PointCoords[] selectPolygonCoords = { new(650, 530) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    [Then(@"the estimator locks the polygon annotation via the context menu")]
    public void ThenTheEstimatorLocksThePolygonAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a polygon annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonHelper.DrawPolygonOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator updates the polygon style properties")]
    public void WhenTheEstimatorUpdatesThePolygonStyleProperties()
    {
      _polygonHelper.UpdatePolygonStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    #endregion Scenario : Draw a Polygon Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario : Draw a Polygon Annotation with custom text on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the polygon annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the polygon annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the polygon on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesThePolygonOnADifferentDrawing()
    {
      PointCoords[] selectPolygonCoords = { new(625, 525) };
      PointCoords[] deSelectPolygonCoords = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_resizedPolygonMetric);
    }

    [When(@"the estimator draws a polygon annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _polygonHelper.DrawPolygonOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator resizes the polygon annotation")]
    public void WhenTheEstimatorResizesThePolygonAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectPolyCoords = { new(150, 150) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.PolygonAssertHelper(_resizedPolygonMetric);
    }

    #endregion Scenario : Draw a Polygon Annotation with custom text on custom layer and style, resize and copy paste

    #region Scenario : Update Polygon Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the polygon annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the polygon annotaiton > validate toaster message
    /// </summary>

    [Then(@"the estimator deletes the polygon annotation")]
    public void ThenTheEstimatorDeletesThePolygonAnnotation()
    {
      int[] xyCoords = { -775, -255 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the polygon to a new location")]
    public void ThenTheEstimatorMovesThePolygonToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(150, 150, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectPolyCoords = { new(300, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.PolygonAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator updates the polygon layer")]
    public void WhenTheEstimatorUpdatesThePolygonLayer()
    {
      PointCoords[] selectPolyCoords = { new(150, 150) };
      PointCoords[] deselectPolyCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPolyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario : Update Polygon Annotation Layer, Move and Delete Annotation

    #region Scenario: Draw Polygon with polar mode and update drawing scale

    [Then(@"estimator calibrates the drawings scale")]
    public void ThenEstimatorCalibratesTheDrawingsScale()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.PolygonAssertHelper(_areaPerimeterCalibratedScale);
    }

    [Then(@"the estimator updates the drawing page scale")]
    public void ThenTheEstimatorUpdatesTheDrawingPageScale()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };
      PointCoords[] deselectPolygonCoords = { new(500, 500) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPolygonCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.PolygonAssertHelper(_updatedDrawingPageScale);
    }

    [When(@"the estimator draws a polygon annotation on default layer with default style using polar mode")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnDefaultLayerWithDefaultStyleUsingPolarMode()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonHelper.DrawPolygonWithPolarMode();

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperialPolar);
    }

    [When(@"the estimator updates the canvas drawing scale")]
    public void WhenTheEstimatorUpdatesTheCanvasDrawingScale()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.PolygonAssertHelper(_areaPerimeterScaleUpdateCanvas);
    }

    #endregion Scenario: Draw Polygon with polar mode and update drawing scale
  }
}
