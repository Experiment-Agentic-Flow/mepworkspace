using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.LengthData;
using liveCount_e2e.TestData.WorkspaceData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.RectangularWorkspace.BasicDraw
{
  [Binding]
  internal class RectangularWorkspaceBasicDrawFeatureSteps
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
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private bool _isMetric;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public RectangularWorkspaceBasicDrawFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasContextMenuPage canvasContextMenuPage,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        CanvasToasterPage canvasToasterPage,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
        GraphicalTakeoffWorkspacePage graphicalTakeoffWorkspacePage,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
        LC_AssertHelper assertHelper,
        RectangularWorkspaceHelper rectangularWorkspaceHelper,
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
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffWorkspacePage = graphicalTakeoffWorkspacePage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _updatedStyleData = common[21];
      _type = common[12];
    }

    #endregion Constructor

    #region Scenario: Draw a rectangular workspace with default name and scale on default layer and style - Copy Paste Same Drawing and then lock the annotation

    [Then(@"the estimator copy and pastes the rectangle workspace on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheRectangleWorkspaceOnTheSameDrawing()
    {
      PointCoords[] deSelectWSCoords = { new(500, 500) };
      PointCoords[] selectWSCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Workspace 2", "1/8\" = 1'");
    }

    [Then(@"the estimator locks the rectangular workspace annotation via the context menu")]
    public void ThenTheEstimatorLocksTheRectangularWorkspaceAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(100, 100);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a rectangular workspace with default name and scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndScaleOnDefaultLayerWithDefaultStyle()
    {
      RectangleCoords drawWSCoords = new(85, 85, 300, 300);
      PointCoords[] selectWSCoords = { new(100, 100) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
    }

    [When(@"the estimator updates the rectangle workspace style properties")]
    public void WhenTheEstimatorUpdatesTheRectangleWorkspaceStyleProperties()
    {
      PointCoords[] selectWSCoords = { new(125, 125) };

      _rectangularWorkspaceHelper.UpdateRectangleWorkSpaceStyleProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
    }

    #endregion Scenario: Draw a rectangular workspace with default name and scale on default layer and style - Copy Paste Same Drawing and then lock the annotation

    #region Scenario: Draw a rectangular workspace with custom name and scale on custom layer and style - update Layer Style properties and then copy paste to new drawing

    [Then(@"the estimator copy and pastes the rectangular workspace to a new drawing")]
    public void ThenTheEstimatorCopyAndPastesTheRectangularWorkspaceToANewDrawing()
    {
      PointCoords[] selectWSCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1 : 2500");
    }

    [Then(@"the estimator deletes the rectangle workspace")]
    public void ThenTheEstimatorDeletesTheRectangleWorkspace()
    {
      int[] xyCoords = { -775, -255 };

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws a rectangular workspace with custom name and scale on custom layer and style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithCustomNameAndScaleOnCustomLayerAndStyle()
    {
      RectangleCoords drawWSCoords = new(85, 85, 300, 300);
      PointCoords[] selectWSCoords = { new(100, 100) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "Custom", "Custom Rect WS", "1 : 2500");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Custom Rect WS", "1 : 2500");
    }

    [When(@"the estimator updates the rectangle workspace layer")]
    public void WhenTheEstimatorUpdatesTheRectangleWorkspaceLayer()
    {
      PointCoords[] selectWSCoords = { new(125, 125) };
      PointCoords[] deselecWSCoords = { new(500, 500) };

      _rectangularWorkspaceHelper.UpdateRectangularWorkspaceLayer(selectWSCoords, deselecWSCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Draw a rectangular workspace with custom name and scale on custom layer and style - update Layer Style properties and then copy paste to new drawing

    #region Scenario: Draw Rectangle Workspace with non-drawing scale and verify annotations drawn within follow its scale

    [Then(@"the estimator deletes the rectangle workspace and verifies annotation quantities")]
    public void ThenTheEstimatorDeletesTheRectangleWorkspaceAndVerifiesAnnotationQuantities()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 375, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());

      // Unlinked Length Annotation
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      Assert.Equal("8.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      // Dimension Annotation
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      Assert.Equal("5.33 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());

      // Circle Annotation
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal("22.34 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("16.76 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Rectangle Annotation
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      Assert.Equal("142.22 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("64.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Polygon Annotation
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      Assert.Equal("106.67 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("44.28 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Area Annotation
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      Assert.Equal("199.11 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("59.93 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [Then(@"the estimator draws annotations within the custom scaled rectangular workspace")]
    public void ThenTheEstimatorDrawsAnnotationsWithinTheCustomScaledRectangularWorkspace()
    {
      DrawAnnotationsForRectangularWorkspace();

      // Unlinked Length Annotation
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      Assert.Equal("32.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      // Dimension Annotation
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      Assert.Equal("21.33 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());

      // Circle Annotation
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal("357.44 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("67.02 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Rectangle Annotation
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      Assert.Equal("2,275.56 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("256.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Polygon Annotation
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      Assert.Equal("1,706.67 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("177.13 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Area Annotation
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      Assert.Equal("3,185.78 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("239.70 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [When(@"the estimator draws a rectangular workspace with default name and custom scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndCustomScaleOnDefaultLayerWithDefaultStyle()
    {
      RectangleCoords drawWSCoords = new(85, 85, 1600, 700);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default", null, "1/32\" = 1'");
    }

    #endregion Scenario: Draw Rectangle Workspace with non-drawing scale and verify annotations drawn within follow its scale

    #region Scenario: Update scale for existing rectangular workspace and verify quantity update for all annotations contained within workspace

    [Then(@"the estimator calibrates the workspace scale and checks updated quantities for all annotations within the workspace")]
    public void ThenTheEstimatorCalibratesTheWorkspaceScaleAndChecksUpdatedQuantitiesForAllAnnotationsWithinTheWorkspace()
    {
      PointCoords[] selectWSCoords = { new(200, 375) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };
      PointCoords[] calibrationCoords = { new(450, 50), new(625, 50) };
      _rectangularWorkspaceHelper.CalibrateExistingRectangularWorkspace(selectWSCoords, calibrationCoords, "25");

      // Unlinked Length
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      Assert.Equal("21.44 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _waitHelper.PowerNap("medium");

      // Dimension Annotation
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      Assert.Equal("14.29 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());

      // Circle Annotation
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal("160.42 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("44.90 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Rectangle Annotation
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      Assert.Equal("1,021.27 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("171.50 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Polygon Annotation
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      Assert.Equal("765.95 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("118.66 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Area Annotation
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      Assert.Equal("1,429.78 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("160.58 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [Then(@"the estimator updates the workspace scale and checks updated quantities for all annotations within the workspace")]
    public void ThenTheEstimatorUpdatesTheWorkspaceScaleAndChecksUpdatedQuantitiesForAllAnnotationsWithinTheWorkspace()
    {
      PointCoords[] selectWSCoords = { new(200, 375) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel("metric");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);

      // Unlinked Length
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      Assert.Equal("1.27 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _waitHelper.PowerNap("medium");

      // Dimension Annotation
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      Assert.Equal("0.85 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());

      // Circle Annotation
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal("0.56 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("2.66 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Rectangle Annotation
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      Assert.Equal("3.58 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("10.16 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Polygon Annotation
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      Assert.Equal("2.69 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("7.03 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Area Annotation
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      Assert.Equal("5.02 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("9.51 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [When(@"the estimator draws a rectangular workspace on default scale and annotations within workspace")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceOnDefaultScaleAndAnnotationsWithinWorkspace()
    {
      RectangleCoords drawWSCoords = new(85, 85, 1600, 700);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
      DrawAnnotationsForRectangularWorkspace();
    }

    #endregion Scenario: Update scale for existing rectangular workspace and verify quantity update for all annotations contained within workspace

    #region Scenario: Resize an existing rectangular workspace with custom scale and verify quantity update for all annotations now contained within workspace

    [Then(@"the estimator draws annotations outside the custom scaled rectangular workspace")]
    public void ThenTheEstimatorDrawsAnnotationsOutsideTheCustomScaledRectangularWorkspace()
    {
      DrawAnnotationsForRectangularWorkspace();
    }

    [Then(@"the estimator resizes the workspace so that all annotations are now contained within the workspace")]
    public void ThenTheEstimatorResizesTheWorkspaceSoThatAllAnnotationsAreNowContainedWithinTheWorkspace()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(103, 91, 1255, 91);
      RectangleCoords clickAndDragCoordsVertical = new(667, 103, 667, 750);
      PointCoords[] selectWSCoords = { new(90, 90) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontal);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsVertical);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);

      // Unlinked Length Annotation
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      Assert.Equal("32.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      // Dimension Annotation
      PointCoords[] selectDimCoords = { new(250, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      Assert.Equal("21.33 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());

      // Circle Annotation
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal("357.44 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("67.02 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Rectangle Annotation
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      Assert.Equal("2,275.56 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("256.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Polygon Annotation
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      Assert.Equal("1,706.67 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("177.13 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

      // Area Annotation
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      Assert.Equal("3,185.78 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal("239.70 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    [When(@"the estimator draws a rectangular workspace with custom scale containing no annotatoins")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithCustomScaleContainingNoAnnotatoins()
    {
      RectangleCoords drawWSCoords = new(85, 85, 100, 100);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default", null, "1/32\" = 1'");
    }

    #endregion Scenario: Resize an existing rectangular workspace with custom scale and verify quantity update for all annotations now contained within workspace

    private void DrawAnnotationsForRectangularWorkspace()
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
      PointCoords[] polygonCoords = { new(700, 150), new(1000, 150), new(1000, 300), new(800, 300) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Polygon", polygonCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Area Annotation
      PointCoords[] areaCoords = { new(800, 400), new(1200, 400), new(1200, 600), new(1000, 600), new PointCoords(800, 500) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", areaCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
