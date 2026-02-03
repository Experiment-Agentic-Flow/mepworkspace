using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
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

namespace liveCount_e2e.Steps.Annotations.Dimension.BasicDraw
{
  [Binding]
  internal class BasicDrawDimensionAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Dimension Data

    private static DimensionData _dimensionLengthCalibratedScale;
    private static DimensionData _dimensionLengthImperial;
    private static DimensionData _dimensionLengthImperialPolar;
    private static DimensionData _dimensionLengthMetric;
    private static DimensionData _dimensionLengthScaleUpdateCanvas;
    private static DimensionData _resizedDimensionMetric;
    private static DimensionData _updatedDrawingPageScale;
    private static DimensionData _updatedStyleData;
    private static List<DimensionData> data = JsonConvert.DeserializeObject<List<DimensionData>>(File.ReadAllText(@"TestData/Dimension/DimensionData.json"));

    #endregion Dimension Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Scale Data

    #region Toaster Message Data

    private CanvasToasterMessages _deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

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
    private DimensionHelper _dimensionHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawDimensionAnnotationFeatureSteps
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
     DimensionHelper dimensionHelper,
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
      _dimensionHelper = dimensionHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
      _waitHelper = waitHelper;
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[5];
      _dimensionLengthImperial = data[0];
      _updatedStyleData = data[1];
      _dimensionLengthMetric = data[2];
      _resizedDimensionMetric = data[3];
      _dimensionLengthCalibratedScale = data[6];
      _dimensionLengthImperialPolar = data[4];
      _dimensionLengthScaleUpdateCanvas = data[5];
      _updatedDrawingPageScale = data[7];
    }

    #endregion Constructor

    #region Scenario: Draw a dimension Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a dimension annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style dimension properties > validate the annotation properties side panel
    /// 3. Copy and paste the dimension annotation on same drawing > validate the note annotation
    /// 4. Lock the dimension annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the dimension on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheDimensionOnTheSameDrawing()
    {
      PointCoords[] selectSourceDimension = { new(100, 85) };
      PointCoords[] deSelectDimension = { new(500, 500) };
      PointCoords[] deSelectPastedDimension = { new(600, 600) };
      PointCoords[] selectPastedDimension = { new(625, 525) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceDimension);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimension);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimension);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedDimension);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _updatedStyleData);
    }

    [Then(@"the estimator locks the dimension annotation via the context menu")]
    public void ThenTheEstimatorLocksTheDimensionAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _dimensionHelper.DrawDimensionOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _dimensionLengthImperial);
    }

    [When(@"the estimator updates the dimension style properties")]
    public void WhenTheEstimatorUpdatesTheDimensionStyleProperties()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };
      PointCoords[] deselectDimensionCoords = { new(500, 500) };

      _dimensionHelper.UpdateDimensionStyleProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectDimensionCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _updatedStyleData);
    }

    #endregion Scenario: Draw a dimension Annotation on default layer and style, update style, copy paste and lock annotation

    #region Scenario: Draw a dimension Annotation with on custom layer and style, resize and copy paste

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a dimension annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Resize the dimension annotation > validate the annotation properties side panel
    /// 3. Copy and Paste the dimension annotation on a different drawing > validate the annotation properties side panel
    /// </summary>

    [Then(@"the estimator copy and pastes the dimension on a different drawing")]
    public void ThenTheEstimatorCopyAndPastesTheDimensionOnADifferentDrawing()
    {
      PointCoords[] selectPastedDimensionCoords = { new(637, 517) };
      PointCoords[] deSelectDimensionCoords = { new(160, 160) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimensionCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedDimensionCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.DimensionAssertHelper(_customStyleData, _resizedDimensionMetric);
    }

    [When(@"the estimator draws a dimension annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _dimensionHelper.DrawDimensionOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_customStyleData, _dimensionLengthMetric);
    }

    [When(@"the estimator resizes the dimension annotation")]
    public void WhenTheEstimatorResizesTheDimensionAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectDimensionCoords = { new(500, 500) };
      PointCoords[] selectMovedDimensionCoords = { new(160, 160) };
      PointCoords[] selectDimensionCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimensionCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimensionCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectMovedDimensionCoords);
      _assertHelper.DimensionAssertHelper(_customStyleData, _resizedDimensionMetric);
    }

    #endregion Scenario: Draw a dimension Annotation with on custom layer and style, resize and copy paste

    #region Scenario: Update dimension Annotation Layer, Move and Delete Annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a dimension annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the dimension annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the dimension annotaiton > validate toaster message
    /// </summary>

    [Then(@"the estimator deletes the dimension annotation")]
    public void ThenTheEstimatorDeletesTheDimensionAnnotation()
    {
      int[] xyCoords = { -775, -255 };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(_deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves the dimension to a new location")]
    public void ThenTheEstimatorMovesTheDimensionToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);
      PointCoords[] deSelectDimension = { new(500, 500) };
      PointCoords[] selectDimensionMoved = { new(300, 300) };
      PointCoords[] selectDimension = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectDimension);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimension);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionMoved);
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(_dimensionLengthMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
    }

    [When(@"the estimator updates the dimension layer")]
    public void WhenTheEstimatorUpdatesTheDimensionLayer()
    {
      PointCoords[] selectDimension = { new(85, 85) };
      PointCoords[] deSelectDimension = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimension);
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectDimension);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimension);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Update dimension Annotation Layer, Move and Delete Annotation

    #region Scenario: Draw dimension with polar mode and update drawing scale

    [Then(@"estimator calibrates the drawings scale for the dimension annotation")]
    public void ThenEstimatorCalibratesTheDrawingsScaleForTheDimensionAnnotation()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();  
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _dimensionLengthCalibratedScale);
    }

    [Then(@"the estimator updates the drawing page scale for the dimension annotation")]
    public void ThenTheEstimatorUpdatesTheDrawingPageScaleForTheDimensionAnnotation()
    {
      PointCoords[] selectCoords = { new(100, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(0, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _updatedDrawingPageScale);
    }

    [When(@"the estimator draws a dimension annotation on default layer with default style using polar mode")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyleUsingPolarMode()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _dimensionHelper.DrawDimensionWithPolarMode();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _dimensionLengthImperialPolar);
    }

    [When(@"the estimator updates the canvas drawing scale for the dimension annotation")]
    public void WhenTheEstimatorUpdatesTheCanvasDrawingScaleForTheDimensionAnnotation()
    {
      PointCoords[] selectDimensionCoords = { new(100, 85) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectDimensionCoords);
      _assertHelper.DimensionAssertHelper(_defaultStyleData, _dimensionLengthScaleUpdateCanvas);
    }

    #endregion Scenario: Draw dimension with polar mode and update drawing scale
  }
}
