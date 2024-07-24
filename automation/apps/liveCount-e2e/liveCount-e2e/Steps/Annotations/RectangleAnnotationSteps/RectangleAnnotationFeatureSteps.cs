using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.RectangleData;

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
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Rectangle Data

    private static RectangleData _expectedRectangleData;
    private static RectangleData _imperialRectangleData;
    private static RectangleData _metricRectangleData;
    private static List<RectangleData> data = JsonConvert.DeserializeObject<List<RectangleData>>(File.ReadAllText(@"TestData/RectangleData/RectangleData.json"));

    #endregion Rectangle Data

    #region Default Drawing Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private DefaultDrawingScales imperialScales = scales[2];
    private DefaultDrawingScales metricScales = scales[3];

    #endregion Default Drawing Data

    #region Toaster Message Data

    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Toaster Message Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public RectangleAnnotationFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasToasterPage canvasToasterPage,
        CanvasSetupHelper canvasSetupHelper,
        DrawingsHelper drawingsHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper,
        LC_AssertHelper assertHelper,
        ScenarioContext scenarioContext
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _assertHelper = assertHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _imperialRectangleData = data[0];
      _metricRectangleData = data[1];
      _expectedAnnotationType = common[11];
    }

    #endregion Constructor

    [Given(@"the estimator uploads the drawing and set (.*) scale")]
    public void GivenIUploadTheDrawingAndSetScale(string unitOfMeasure)
    {
      _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.ClickScaleDropdownSelectScale(0, imperialScales.oneEighthToOne);
          break;

        case "Metric (centimeters, meters)":
          _drawingsHelper.ClickScaleDropdownSelectScale(0, metricScales.oneTo500);
          break;

        default:
          break;
      }
    }

    [Then(@"the estimator validates the drawn rectangle annotation")]
    public void ThenTheEstimatorValidatesTheDrawnRectangleAnnotation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.RectangleAssertHelper(_expectedRectangleData);
    }

    [Then(@"the estimator validates the toaster")]
    public void ThenTheEstimatorValidatesTheToaster()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws a rectangle annotation on default layer with default style")]
    public void WhenIDrawARectangleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawBasicRectangleAnnotation();
    }

    [When(@"the estimator selects the annotation")]
    [Then(@"the estimator selects the annotation")]
    public void WhenISelectTheAnnotation()
    {
      PointCoords[] xyPointCoords = { new(85, 87) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    [When(@"the estimator deletes the annotation via context menu")]
    public void WhenTheEstimatorDeletesTheAnnotationWithContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, "delete");
    }

    [When(@"the estimator deletes the annotation via delete key")]
    public void WhenTheEstimatorDeletesTheAnnotationWithDeleteKey()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords);
    }

    [When(@"the estimator deletes the annotation via shift delete keys")]
    public void WhenTheEstimatorDeletesTheAnnotationWithShiftDeleteKeys()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.DeleteAnnotationWithShiftDelete(xyCoords);
    }

    [When(@"the estimator draws a rectangle annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangleAnnotationOnCustomLayerWithCustomStyle()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicRectangleAnnotation();
    }

    [When(@"the estimator locks the rectangular annotation via the context menu")]
    public void WhenTheEstimatorLocksTheRectangularAnnotationViaTheContextMenu()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicRectangleAnnotation();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    [When(@"the estimator moves the annotation to a new location, leaves and returns to the canvas")]
    public void WhenTheEstimatorMovesTheAnnotationToANewLocationLeavesAndReturnsToTheCanvas()
    {
      int[] xyCoordsSelectAnnotation = { xy250CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord };

      int[] xyCoordsMoveAnnotation = { xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoordsMoveAnnotation);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);
    }

    [When(@"the estimator updates layer and style to new value")]
    public void WhenTheEstimatorUpdatesLayerAndStyleToNewValue()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("LCN Auto Layer");
      Thread.Sleep(300);
      _graphicalTakeoffAnnotationSidePanelHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel();
      Thread.Sleep(300);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    private void DrawBasicRectangleAnnotation()
    {
      RectangleCoords xyRecCoords = new(85, 85, 200, 200);

      _expectedRectangleData = _imperialRectangleData;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expectedRectangleData = _metricRectangleData;
        _expectedStyleData = _customStyleData;
      }

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Rectangle", xyRecCoords);
    }
  }
}
