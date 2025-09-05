using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.RectangleData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Circle.BasicDraw
{
  [Binding]
  internal class BasicDrawCircleAnnotationFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Circle Data

    private static CircleData _areaPerimeterCalibratedScale;
    private static CircleData _areaPerimeterScaleUpdateCanvas;
    private static CircleData _imperialCircleData;
    private static CircleData _metricCircleData;
    private static CircleData _resizedCircleMetric;
    private static CircleData _updatedDrawingPageScale;
    private static List<CircleData> data = JsonConvert.DeserializeObject<List<CircleData>>(File.ReadAllText(@"TestData/CircleData/CircleData.json"));

    #endregion Circle Data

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
    private CircleHelper _circleHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawCircleAnnotationFeatureSteps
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
     CircleHelper circleHelper,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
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
      _circleHelper = circleHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _imperialCircleData = data[0];
      _metricCircleData = data[1];
      _resizedCircleMetric = data[2];
      _areaPerimeterScaleUpdateCanvas = data[3];
      _areaPerimeterCalibratedScale = data[4];
      _updatedDrawingPageScale = data[5];
      _expectedAnnotationType = common[3];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _updatedStyleData = common[21];
    }

    #endregion Constructor

    #region Scenario: Draw a Circle Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario tests the following functionality:
    /// 1. Draw a circle annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style circle properties > validate the annotation properties side panel
    /// 3. Copy and paste the circle annotation on same drawing > validate the circle annotation
    /// 4. Lock the circle annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the circle on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheCircleOnTheSameDrawing()
    {
      PointCoords[] deSelectCircleCoords = { new(300, 300) };
      PointCoords[] selectCircleCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      ClickAnnotationWithRetry(selectCircleCoords);
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_imperialCircleData);
    }

    [Then(@"the estimator locks the circle annotation via the context menu")]
    public void ThenTheEstimatorLocksTheCircleAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a circle annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsACircleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _circleHelper.DrawCircleOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_imperialCircleData);
    }

    [When(@"the estimator updates the circle style properties")]
    public void WhenTheEstimatorUpdatesTheCircleStyleProperties()
    {
      _circleHelper.UpdateCircleStyleProperties();
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_imperialCircleData);
    }

    #endregion Scenario: Draw a Circle Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a circle Annotation with on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a circle annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the circle annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the circle annotation on a different drawing > validate the annotation properties side panel
    /// </summary>
    ///
    [Then(@"the estimator copy and pastes the circle on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheCircleOnADifferentDrawing()
    {
      PointCoords[] selectCircleCoords = { new(540, 515) };
      PointCoords[] deselectCircleCoords = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_resizedCircleMetric);
    }

    [When(@"the estimator draws a circle annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsACircleAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _circleHelper.DrawCircleOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CircleAssertHelper(_metricCircleData);
    }

    [When(@"the estimator resizes the circle annotation")]
    public void WhenTheEstimatorResizesTheCircleAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(207, 206, 300, 300);
      PointCoords[] deSelectCircleCoords = { new(500, 500) };
      PointCoords[] selectCircleCoords = { new(150, 150) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCircleCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _assertHelper.CircleAssertHelper(_resizedCircleMetric);
    }

    #endregion Scenario: Draw a circle Annotation with on custom layer and style, resize and copy paste

    #region Scenario: Update circle Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a circle annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the circle annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the circle annotaiton > validate toaster message
    /// </summary>

    [Then(@"the estimator deletes the circle annotation")]
    public void ThenTheEstimatorDeletesTheCircleAnnotation()
    {
      int[] xyCoords = { -775, -255 };

      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the circle to a new location")]
    public void ThenTheEstimatorMovesTheCircleToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(125, 125, 300, 300);
      PointCoords[] deSelectRectCoords = { new(500, 500) };
      PointCoords[] selectRectCoords = { new(300, 300) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectRectCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.CircleAssertHelper(_metricCircleData);
    }

    [When(@"the estimator updates the circle layer")]
    public void WhenTheEstimatorUpdatesTheCircleLayer()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };
      PointCoords[] deselectCircleCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Update circle Annotation Layer, Move and Delete Annotation

    #region Scenario: Draw circle and update drawing scale

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a circle annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update Canvas Drawing scale from 1/8" = 1' to 3/16" = 1' > validate the annotation properties side panel
    /// 3. Update the canvas drawing scale by calibration > validate the annotation properties side panel
    /// 4. Return to the drawings and update the scale from calibrated to 3/16" = 1' > validate the annotation properties side panel
    /// </summary>

    [Then(@"estimator calibrates the drawings scale for circle")]
    public void ThenEstimatorCalibratesTheDrawingsScaleForCircle()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.CircleAssertHelper(_areaPerimeterCalibratedScale);
    }

    [Then(@"the estimator updates the drawing page scale for circle")]
    public void ThenTheEstimatorUpdatesTheDrawingPageScaleForCircle()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };
      PointCoords[] deselectCircleCoords = { new(500, 500) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCircleCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.CircleAssertHelper(_updatedDrawingPageScale);
    }

    [When(@"the estimator updates the canvas drawing scale for circle")]
    public void WhenTheEstimatorUpdatesTheCanvasDrawingScaleForCircle()
    {
      PointCoords[] selectCircleCoords = { new(125, 125) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCircleCoords);
      _assertHelper.CircleAssertHelper(_areaPerimeterScaleUpdateCanvas);
    }

    #endregion Scenario: Draw circle and update drawing scale

    public void ClickAnnotationWithRetry(PointCoords[] points, int maxRetries = 3, int waitMsBetweenRetries = 500)
    {
      int attempts = 0;
      bool isPanelVisible = false;

      while (attempts < maxRetries && !isPanelVisible)
      {
        attempts++;

        // Click annotation coordinates
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(points);
        Console.WriteLine($"Attempt {attempts}: Clicked annotation at specified coordinates.");

        try
        {
          // Wait until the annotation properties side panel is visible
          _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();

          Console.WriteLine($"✅ Side panel appeared after click attempt {attempts}.");
          isPanelVisible = true;  // Success
        }
        catch (WebDriverTimeoutException)
        {
          Console.WriteLine($"⚠️ Side panel NOT visible after click attempt {attempts}. Fallback click will be retried.");
          System.Threading.Thread.Sleep(waitMsBetweenRetries);
        }
      }

      if (!isPanelVisible)
      {
        Console.WriteLine($"❌ Failed to show annotation properties side panel after {maxRetries} click attempts.");
        throw new Exception($"Failed to show annotation properties side panel after {maxRetries} click attempts.");
      }
    }
  }
}
