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

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.BasicDraw
{
  [Binding]
  internal class PolygonWorkspaceBasicDrawFeatureSteps
  {
    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleData;
    private CommonAnnotationData _defaultStyleData;
    private CommonAnnotationData _type;
    private CommonAnnotationData _updatedStyleData;
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public PolygonWorkspaceBasicDrawFeatureSteps
      (
        LC_AssertHelper assertHelper,
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasContextMenuPage canvasContextMenuPage,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        CanvasToasterPage canvasToasterPage,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
        PolygonWorkspaceHelper polygonWorkspaceHelper,
        ScenarioContext scenarioContext,
        WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _polygonWorkspaceHelper = polygonWorkspaceHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _updatedStyleData = common[21];
      _type = common[10];
    }

    #endregion Constructor

    #region Scenario: Draw a polygon workspace with default name and scale on default layer and style, copy paste and lock annotation

    [Then(@"the estimator copy and pastes the polygon workspace on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesThePolygonWorkspaceOnTheSameDrawing()
    {
      PointCoords[] deSelectWSCoords = { new(500, 500) };
      PointCoords[] selectWSCoords = { new(540, 515) };
      PointCoords[] deSelectPastedWSCoords = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPastedWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      // Commented Out until HON-32692 is resolved
      //_assertHelper.WorkspaceAssertHelper("Polygon Workspace 2", "1/8\" = 1'");
    }

    [Then(@"the estimator locks the polygon workspace annotation via the context menu")]
    public void ThenTheEstimatorLocksThePolygonWorkspaceAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(100, 100);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a polygon workspace with default name and scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndScaleOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(300, 85),
        new(450, 150),
        new(300, 500),
        new(85, 500)
      };
      PointCoords[] selectWSCoords = { new(100, 100) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Polygon Workspace 1", "1/8\" = 1'");
    }

    [When(@"the estimator updates the polygon workspace style properties")]
    public void WhenTheEstimatorUpdatesThePolygonWorkspaceStyleProperties()
    {
      PointCoords[] selectPolWSCoords = { new(125, 125) };
      PointCoords[] deSelectPolWSCoords = { new(500, 500) };

      _polygonWorkspaceHelper.UpdatePolygonWorkspaceStyleProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Polygon Workspace 1", "1/8\" = 1'");
    }

    #endregion Scenario: Draw a polygon workspace with default name and scale on default layer and style, copy paste and lock annotation

    #region Scenario: Draw a polygon workspace with custom name and scale on custom layer and style, update layer style properties and then copy paste to new drawing

    [Then(@"the estimator copy and pastes the polygon workspace to a new drawing")]
    public void ThenTheEstimatorCopyAndPastesThePolygonWorkspaceToANewDrawing()
    {
      PointCoords[] selectWSCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(375, 175, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      _assertHelper.AnnotationTypeAssertHelper(_type);
      // Commented Out until HON-32692 is resolved
      //_assertHelper.WorkspaceAssertHelper("Polygon Workspace 1", "1 : 2500");
    }

    [Then(@"the estimator deletes the polygon workspace")]
    public void ThenTheEstimatorDeletesThePolygonWorkspace()
    {
      PointCoords deletePolygonWSCoords = new(85, 85);

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePolygonWSCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws a polygon workspace with custom name and scale on custom layer and style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndScaleOnCustomLayerAndStyle()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(300, 85),
        new(450, 150),
        new(300, 500),
        new(85, 500)
      };
      PointCoords[] selectWSCoords = { new(100, 100) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "Custom", "Custom Polygon WS", "1 : 2500");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Custom Polygon WS", "1 : 2500");
    }

    [When(@"the estimator updates the polygon workspace layer")]
    public void WhenTheEstimatorUpdatesThePolygonWorkspaceLayer()
    {
      PointCoords[] selectWSCoords = { new(125, 125) };
      PointCoords[] deselectWSCoords = { new(500, 500) };

      _polygonWorkspaceHelper.UpdatePolygonWorkspaceLayer(selectWSCoords, deselectWSCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Draw a polygon workspace with custom name and scale on custom layer and style, update layer style properties and then copy paste to new drawing

    #region Scenario: Draw polygon workspace with non-drawing scale and verify annotations drawn within follow its scale

    [Then(@"the estimator deletes the polygon workspace and verifies annotation quantities")]
    public void ThenTheEstimatorDeletesThePolygonWorkspaceAndVerifiesAnnotationQuantities()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 375, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      ValidateUnlinkedLengthAnnotationForPolygonWorkspace("8.00 ft");
      ValidateDimensionAnnotationForPolygonWorkspace("5.33 ft");
      ValidateCircleAnnotationForPolygonWorkspace("22.34 ft²", "16.76 ft");
      ValidateRectangleAnnotationForPolygonWorkspace("142.22 ft²", "64.00 ft");
      ValidatePolygonAnnotationForPolygonWorkspace("85.33 ft²", "37.33 ft");
      ValidateAreaAnnotationForPolygonWorkspace("142.22 ft²", "49.26 ft");
    }

    [Then(@"the estimator draws annotations within the custom scaled polygon workspace")]
    public void ThenTheEstimatorDrawsAnnotationsWithinTheCustomScaledPolygonWorkspace()
    {
      DrawAnnotationsForPolygonWorkspace();

      ValidateUnlinkedLengthAnnotationForPolygonWorkspace("32.00 ft");
      ValidateDimensionAnnotationForPolygonWorkspace("21.33 ft");
      ValidateCircleAnnotationForPolygonWorkspace("357.44 ft²", "67.02 ft");
      ValidateRectangleAnnotationForPolygonWorkspace("2,275.56 ft²", "256.00 ft");
      ValidatePolygonAnnotationForPolygonWorkspace("1,365.33 ft²", "149.33 ft");
      ValidateAreaAnnotationForPolygonWorkspace("2,275.56 ft²", "197.04 ft");
    }

    [When(@"the estimator draws a polygon workspace with default name and custom scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndCustomScaleOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(1050, 85),
        new(1050, 650),
        new(85, 650)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default", null, "1/32\" = 1'");
    }

    #endregion Scenario: Draw polygon workspace with non-drawing scale and verify annotations drawn within follow its scale

    #region Scenario: Update scale for existing polygon workspace and verify quantity update for all annotations contained within workspace

    [Then(@"the estimator calibrates the polygon workspace scale and checks updated quantities for all annotations within the workspace")]
    public void ThenTheEstimatorCalibratesThePolygonWorkspaceScaleAndChecksUpdatedQuantitiesForAllAnnotationsWithinTheWorkspace()
    {
      PointCoords[] selectWSCoords = { new(90, 90) };
      PointCoords[] calibrationCoords = { new(450, 50), new(625, 50) };

      _polygonWorkspaceHelper.CalibrateExistingPolygonWorkspace(selectWSCoords, calibrationCoords, "25");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForPolygonWorkspace("10.08 m");
      ValidateDimensionAnnotationForPolygonWorkspace("6.72 m");
      ValidateCircleAnnotationForPolygonWorkspace("35.49 m²", "21.12 m");
      ValidateRectangleAnnotationForPolygonWorkspace("225.96 m²", "80.67 m");
      ValidatePolygonAnnotationForPolygonWorkspace("135.58 m²", "47.06 m");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForPolygonWorkspace("225.96 m²", "62.09 m");
    }

    [Then(@"the estimator updates the polygon workspace scale and checks updated quantities for all annotations within the workspace")]
    public void ThenTheEstimatorUpdatesThePolygonWorkspaceScaleAndChecksUpdatedQuantitiesForAllAnnotationsWithinTheWorkspace()
    {
      PointCoords[] selectWSCoords = { new(90, 90) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel("metric");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForPolygonWorkspace("1.27 m");
      ValidateDimensionAnnotationForPolygonWorkspace("0.85 m");
      ValidateCircleAnnotationForPolygonWorkspace("0.56 m²", "2.66 m");
      ValidateRectangleAnnotationForPolygonWorkspace("3.58 m²", "10.16 m");
      ValidatePolygonAnnotationForPolygonWorkspace("2.15 m²", "5.93 m");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForPolygonWorkspace("3.58 m²", "7.82 m");
    }

    [When(@"the estimator draws a polygon workspace on default scale and annotations within workspace")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceOnDefaultScaleAndAnnotationsWithinWorkspace()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(1050, 85),
        new(1050, 650),
        new(85, 650)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default");
      DrawAnnotationsForPolygonWorkspace();
    }

    [When(@"the estimator draws a polygon workspace with custom scale containing no annotatoins")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomScaleContainingNoAnnotatoins()
    {
      PointCoords[] drawWSCoords = {
        new(85, 85),
        new(135, 85),
        new(135, 650),
        new(85, 650)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _polygonWorkspaceHelper.DrawPolygonWorkspaceOnLayerStyle(drawWSCoords, "default", null, "1/32\" = 1'");
    }

    private void DrawAnnotationsForPolygonWorkspace()
    {
      // Unlinked Length Annotation
      PointCoords[] lengthCoords = { new(150, 150), new(300, 150) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Dimension Annotation
      PointCoords[] dimensionCoords = { new(250, 250), new(350, 250) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Dimension", dimensionCoords);

      // Circle Annotation
      RectangleCoords circleCoords = new(500, 400, 550, 400);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Circle", circleCoords);

      // Rectangle Annotation
      RectangleCoords rectangleCoords = new(150, 500, 650, 600);
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Rectangle", rectangleCoords);

      // Polygon Annotation
      PointCoords[] polygonCoords = { new(600, 150), new(800, 150), new(800, 300), new(600, 300) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Polygon", polygonCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Area Annotation
      PointCoords[] areaCoords = { new(700, 300), new(1000, 300), new(1000, 500), new(900, 500), new PointCoords(700, 400) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", areaCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void ValidateAreaAnnotationForPolygonWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectAreaCoords = { new(850, 400) };
      PointCoords[] deSelectAreaCoords = { new(85, 50) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedAreaText(expectedArea);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPerimeterText(expectedPerimeter);
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    private void ValidateCircleAnnotationForPolygonWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    private void ValidateDimensionAnnotationForPolygonWorkspace(string expectedDimLength)
    {
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(expectedDimLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
    }

    private void ValidatePolygonAnnotationForPolygonWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectPolygonCoords = { new(700, 200) };
      PointCoords[] deSelectPolygonCoords = { new(600, 600) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
    }

    private void ValidateRectangleAnnotationForPolygonWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    private void ValidateUnlinkedLengthAnnotationForPolygonWorkspace(string expectedLength)
    {
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal(expectedLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Update scale for existing polygon workspace and verify quantity update for all annotations contained within workspace

    #region Scenario: Resize an existing polygon workspace with custom scale and verify quantity update for all annotations now contained within workspace

    [Then(@"the estimator draws annotations outside the custom scaled polygon workspace")]
    public void ThenTheEstimatorDrawsAnnotationsOutsideTheCustomScaledPolygonWorkspace()
    {
      DrawAnnotationsForPolygonWorkspace();
    }

    [Then(@"the estimator resizes the polygon workspace so that all annotations are now contained within the workspace")]
    public void ThenTheEstimatorResizesThePolygonWorkspaceSoThatAllAnnotationsAreNowContainedWithinTheWorkspace()
    {
      RectangleCoords clickAndDragCoordsHorizontalUpperRightCorner = new(135, 85, 1050, 85);
      RectangleCoords clickAndDragCoordsHorizontalBottomRightCorner = new(135, 650, 1050, 650);
      PointCoords[] selectWSCoords = { new(90, 90) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontalUpperRightCorner);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontalBottomRightCorner);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForPolygonWorkspace("32.00 ft");
      ValidateDimensionAnnotationForPolygonWorkspace("21.33 ft");
      ValidateCircleAnnotationForPolygonWorkspace("357.44 ft²", "67.02 ft");
      ValidateRectangleAnnotationForPolygonWorkspace("2,275.56 ft²", "256.00 ft");
      ValidatePolygonAnnotationForPolygonWorkspace("1,365.33 ft²", "149.33 ft");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForPolygonWorkspace("2,275.56 ft²", "197.04 ft");
    }

    #endregion Scenario: Resize an existing polygon workspace with custom scale and verify quantity update for all annotations now contained within workspace
  }
}
