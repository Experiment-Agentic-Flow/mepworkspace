using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.PolygonData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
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
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Polygon Data

    private static PolygonData _areaPerimeterImperial;
    private static PolygonData _areaPerimeterMetric;
    private static PolygonData _expectedAreaPerimeter;
    private static PolygonData _resizedPolygonMetric;
    private static List<PolygonData> areaPerimeter = JsonConvert.DeserializeObject<List<PolygonData>>(File.ReadAllText(@"TestData/PolygonData/PolygonData.json"));

    #endregion Polygon Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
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
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     LC_AssertHelper assertHelper,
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
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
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
    }

    #endregion Constructor

    #region Scenario : Draw a Polygon Annotation on default layer and style, update style, copy paste and lock annotation

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on default layer and style > validate the annotation properties side panel
    /// 2. Update individual style polygon properties > validate the annotation properties side panel
    /// 3. Copy and paste the note annotation on same drawing > validate the note annotation
    /// 4. Lock the note annotation via the context menu > validate the context menu
    /// </summary>

    [Then(@"the estimator copy and pastes the polygon on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesThePolygonOnTheSameDrawing()
    {
      PointCoords[] deSelectPolygonCoords = { new(500, 500) };
      PointCoords[] selectPolygonCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolygonCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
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
      PointCoords[] selectPolygonCoords = { new(540, 515) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 150, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_resizedPolygonMetric);
    }

    [When(@"the estimator draws a polygon annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] selectPolygonCoords = { new(150, 150) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _polygonHelper.DrawPolygonOnLayerStyle("custom");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPolygonCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.PolygonAssertHelper(_areaPerimeterMetric);
    }

    [When(@"the estimator resizes the polygon annotation")]
    public void WhenTheEstimatorResizesThePolygonAnnotation()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectNoteCoords = { new(150, 150) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _assertHelper.PolygonAssertHelper(_resizedPolygonMetric);
    }

    #endregion Scenario : Draw a Polygon Annotation with custom text on custom layer and style, resize and copy paste

    #region Scenario : Update Polygon Annotation Layer, Move and Delete Annotation

    [Then(@"the estimator deletes the polygon annotation")]
    public void ThenTheEstimatorDeletesThePolygonAnnotation()
    {
    }

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Draw a polygon annotation on custom layer and style > validate the annotation properties side panel
    /// 2. Update Layer > validate the annotation properties side panel
    /// 3. Move the polygon annotation to a new location > validate the annotation properties side panel
    /// 4. Delete the polygon annotaiton > validate toaster message
    /// </summary>
    ///
    [Then(@"the estimator moves the polygon to a new location")]
    public void ThenTheEstimatorMovesThePolygonToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(150, 150, 300, 300);
      PointCoords[] deSelectPolyCoords = { new(500, 500) };
      PointCoords[] selectNoteCoords = { new(150, 150) };

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPolyCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectNoteCoords);
      _assertHelper.PolygonAssertHelper(_areaPerimeterImperial);
    }

    [When(@"the estimator updates the polygon layer")]
    public void WhenTheEstimatorUpdatesThePolygonLayer()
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

    #endregion Scenario : Update Polygon Annotation Layer, Move and Delete Annotation
  }
}
