using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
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
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      // Commented Out until HON-32692 is resolved
      //_assertHelper.WorkspaceAssertHelper("Workspace 2", "1/8\" = 1'");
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
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
    }

    [When(@"the estimator updates the rectangle workspace style properties")]
    public void WhenTheEstimatorUpdatesTheRectangleWorkspaceStyleProperties()
    {
      PointCoords[] selectWSCoords = { new(125, 125) };
      PointCoords[] deselectWSCoords = { new(500, 500) };

      _rectangularWorkspaceHelper.UpdateRectangleWorkSpaceStyleProperties();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedTransparency("50");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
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
      PointCoords[] deselecWSCoords = { new(500, 500) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      _assertHelper.AnnotationTypeAssertHelper(_type);
      // Commented Out until HON-32692 is resolved
      //_assertHelper.WorkspaceAssertHelper("Workspace 1", "1 : 2500");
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
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselecWSCoords);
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
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForRectangularWorkspace("8.00 ft");
      ValidateDimensionAnnotationForRectangularWorkspace("5.33 ft");
      ValidateCircleAnnotationForRectangularWorkspace("22.34 ft²", "16.76 ft");
      ValidateRectangleAnnotationForRectangularWorkspace("142.22 ft²", "64.00 ft");
      ValidatePolygonAnnotationForRectangularWorkspace("106.67 ft²", "44.28 ft");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForRectangularWorkspace("199.11 ft²", "59.93 ft");
    }

    [Then(@"the estimator draws annotations within the custom scaled rectangular workspace")]
    public void ThenTheEstimatorDrawsAnnotationsWithinTheCustomScaledRectangularWorkspace()
    {
      DrawAnnotationsForRectangularWorkspace();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForRectangularWorkspace("32.00 ft");
      ValidateDimensionAnnotationForRectangularWorkspace("21.33 ft");
      ValidateCircleAnnotationForRectangularWorkspace("357.44 ft²", "67.02 ft");
      ValidateRectangleAnnotationForRectangularWorkspace("2,275.56 ft²", "256.00 ft");
      ValidatePolygonAnnotationForRectangularWorkspace("1,706.67 ft²", "177.13 ft");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForRectangularWorkspace("3,185.78 ft²", "239.70 ft");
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
      PointCoords[] calibrationCoords = { new(450, 50), new(625, 50) };
      _rectangularWorkspaceHelper.CalibrateExistingRectangularWorkspace(selectWSCoords, calibrationCoords, "25");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForRectangularWorkspace("10.08 m");
      ValidateDimensionAnnotationForRectangularWorkspace("6.72 m");
      ValidateCircleAnnotationForRectangularWorkspace("35.49 m²", "21.12 m");
      ValidateRectangleAnnotationForRectangularWorkspace("225.96 m²", "80.67 m");
      ValidatePolygonAnnotationForRectangularWorkspace("169.47 m²", "55.82 m");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForRectangularWorkspace("316.35 m²", "75.53 m");
    }

    [Then(@"the estimator updates the workspace scale and checks updated quantities for all annotations within the workspace")]
    public void ThenTheEstimatorUpdatesTheWorkspaceScaleAndChecksUpdatedQuantitiesForAllAnnotationsWithinTheWorkspace()
    {
      PointCoords[] selectWSCoords = { new(200, 375) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel("metric");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForRectangularWorkspace("1.27 m");
      ValidateDimensionAnnotationForRectangularWorkspace("0.85 m");
      ValidateCircleAnnotationForRectangularWorkspace("0.56 m²", "2.66 m");
      ValidateRectangleAnnotationForRectangularWorkspace("3.58 m²", "10.16 m");
      ValidatePolygonAnnotationForRectangularWorkspace("2.69 m²", "7.03 m");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForRectangularWorkspace("5.02 m²", "9.51 m");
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
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateUnlinkedLengthAnnotationForRectangularWorkspace("32.00 ft");
      ValidateDimensionAnnotationForRectangularWorkspace("21.33 ft");
      ValidateCircleAnnotationForRectangularWorkspace("357.44 ft²", "67.02 ft");
      ValidateRectangleAnnotationForRectangularWorkspace("2,275.56 ft²", "256.00 ft");
      ValidatePolygonAnnotationForRectangularWorkspace("1,706.67 ft²", "177.13 ft");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      ValidateAreaAnnotationForRectangularWorkspace("3,185.78 ft²", "239.70 ft");
    }

    [When(@"the estimator draws a rectangular workspace with custom scale containing no annotatoins")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithCustomScaleContainingNoAnnotatoins()
    {
      RectangleCoords drawWSCoords = new(85, 85, 100, 100);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default", null, "1/32\" = 1'");
    }

    #endregion Scenario: Resize an existing rectangular workspace with custom scale and verify quantity update for all annotations now contained within workspace

    #region Private Methods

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

    private void ValidateAreaAnnotationForRectangularWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectAreaCoords = { new(1000, 500) };
      PointCoords[] deSelectAreaCoords = { new(85, 50) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAreaCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedAreaText(expectedArea);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPerimeterText(expectedPerimeter);
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }
    /// <summary>
    /// Retaining for potential toubleshooting as the area validation has been flaky in the past.
    /// This method includes additional logging and error handling to help diagnose issues if the validation fails.
    /// </summary>
    
    //private void ValidateAreaAnnotationForRectangularWorkspace(string expectedArea, string expectedPerimeter)
    //{
    //  PointCoords[] selectAreaCoords = { new(1000, 500) };
    //  PointCoords[] deSelectAreaCoords = { new(85, 50) };

    //  _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAreaCoords);
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectAreaCoords);
    //  _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();

    //  // Try waiting for the fields to match expected values
    //  try
    //  {
    //    _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedAreaText(expectedArea);
    //    _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPerimeterText(expectedPerimeter);
    //  }
    //  catch (Exception ex)
    //  {
    //    // If the wait times out, log the actual UI values right now before failing
    //    var timeoutArea = _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity();
    //    var timeoutPerimeter = _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity();

    //    Console.WriteLine("--- FLAKY TEST DEBUG: WAIT TIMEOUT ---");
    //    Console.WriteLine($"Expected Area: '{expectedArea}' | Actual UI Text on Timeout: '{timeoutArea}'");
    //    Console.WriteLine($"Expected Perimeter: '{expectedPerimeter}' | Actual UI Text on Timeout: '{timeoutPerimeter}'");
    //    Console.WriteLine($"Exception Error: {ex.Message}");
    //    throw; // Rethrow to fail the test naturally
    //  }

    //  // If the waits pass successfully, fetch values for assertion
    //  var actualArea = _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity();
    //  var actualPerimeter = _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity();

    //  Console.WriteLine("--- FLAKY TEST DEBUG: SUCCESSFUL MATCH ---");
    //  Console.WriteLine($"Area -> Expected: '{expectedArea}', Actual: '{actualArea}'");
    //  Console.WriteLine($"Perimeter -> Expected: '{expectedPerimeter}', Actual: '{actualPerimeter}'");

    //  Assert.Equal(expectedArea, actualArea);
    //  Assert.Equal(expectedPerimeter, actualPerimeter);
    //}

    private void ValidateCircleAnnotationForRectangularWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectCircleCoords = { new(500, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    private void ValidateDimensionAnnotationForRectangularWorkspace(string expectedDimLength)
    {
      PointCoords[] selectDimCoords = { new(350, 250) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(expectedDimLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
    }

    private void ValidatePolygonAnnotationForRectangularWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectPolygonCoords = { new(875, 225) };
      PointCoords[] deSelectPolygonCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
    }

    private void ValidateRectangleAnnotationForRectangularWorkspace(string expectedArea, string expectedPerimeter)
    {
      PointCoords[] selectRectangleCoords = { new(200, 550) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectangleCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(expectedArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    private void ValidateUnlinkedLengthAnnotationForRectangularWorkspace(string expectedLength)
    {
      PointCoords[] selectlengthCoords = { new(150, 150) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectlengthCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(expectedLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Private Methods
  }
}
