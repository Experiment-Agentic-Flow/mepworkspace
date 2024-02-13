using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.DrawingData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.DefaultDrawingScales;

namespace liveCount_e2e.Steps.TakeoffPageSteps.RectangleAnnotationSteps
{
  [Binding]
  public class RectangleAnnotationFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasStyleHelper _canvasStyleHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<AnnotationProperties> annotationProperties = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private AnnotationProperties annotationPropertiesImperialCustomLayerStyle = annotationProperties[45];
    private AnnotationProperties annotationPropertiesImperialDefaultLayerStyle = annotationProperties[0];
    private AnnotationProperties annotationPropertiesMetricCustomLayerStyle = annotationProperties[46];
    private AnnotationProperties annotationPropertiesMetricDefaultLayerStyle = annotationProperties[1];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private DefaultDrawingScales imperialScales = scales[2];
    private DefaultDrawingScales metricScales = scales[3];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public RectangleAnnotationFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasToasterPage canvasToasterPage,
        CanvasSetupHelper canvasSetupHelper,
        CanvasStyleHelper canvasStyleHelper,
        DrawingsHelper drawingsHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasStyleHelper = canvasStyleHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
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

    [Then(@"the estimator validates the rectangle drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangleDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangle drawn on default layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangleDrawnOnDefaultLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          // commented out assert below until defect is fixed HON-24314 is fixed
          //Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          // commented out assert below until defect is fixed HON-24314 is fixed
          //Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangle updated to default layer and style on the Annotation Properties Side Panel for '([^']*)'")]
    [Then(@"the estimator validates the circle updated to default layer and style on the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheRectangleUpdatedToDefaultLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdownValue());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdownValue());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdownValue());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdownValue());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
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
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
    }

    [When(@"the estimator selects the annotation")]
    [Then(@"the estimator selects the annotation")]
    public void WhenISelectTheAnnotation()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, 88 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator deletes the annotation via context menu")]
    public void WhenTheEstimatorDeletesTheAnnotationWithContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, "delete");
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
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
    }

    [When(@"the estimator locks the rectangular annotation via the context menu")]
    public void WhenTheEstimatorLocksTheRectangularAnnotationViaTheContextMenu()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    [When(@"the estimator moves the annotation to a new location, leaves and returns to the canvas")]
    public void WhenTheEstimatorMovesTheAnnotationToANewLocationLeavesAndReturnsToTheCanvas()
    {
      int[] xyCoordsSelectAnnotation = { xy250CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord };

      int[] xyCoordsMoveAnnotation = { xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoordsMoveAnnotation);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);
    }

    [When(@"the estimator updates layer and style to new value")]
    public void WhenTheEstimatorUpdatesLayerAndStyleToNewValue()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel();
      Thread.Sleep(300);
      _canvasStyleHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel();
      Thread.Sleep(300);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
