using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using System.Threading;


namespace liveCount_e2e.Steps.TakeoffPageSteps.RectangleAnnotationSteps
{
  [Binding]
  public class RectangleAnnotationFeatureSteps
  {
    // Toaster Message Text
    CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    // Drawing Scale Data
    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/DrawingScale.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/DrawingScale.json"))[1];

    // Canvas Drawings Data
    CanvasDrawings canvasDrawings = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];

    // Annotation Properties Data
    AnnotationProperties annotationPropertiesImperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[0];
    AnnotationProperties annotationPropertiesMetricDefaultLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[1];
    AnnotationProperties annotationPropertiesImperialCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[45];
    AnnotationProperties annotationPropertiesMetricCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[46];

    // Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private HeaderPage _headerPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasToasterPage _canvasToasterPage;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasStyleHelper _canvasStyleHelper;

    public RectangleAnnotationFeatureSteps
      (
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper,
      SettingsStyleHelper settingsStyleHelper,
      HeaderPage headerPage,
      CanvasLayerHelper canvasLayerHelper,
      CanvasToasterPage canvasToasterPage,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasStyleHelper canvasStyleHelper
      )
    {
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _settingsStyleHelper = settingsStyleHelper;
      _headerPage = headerPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasToasterPage = canvasToasterPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasStyleHelper = canvasStyleHelper;
    }

    [Given(@"the estimator uploads the drawing and set (.*) scale")]
    public void GivenIUploadTheDrawingAndSetScale(string unitOfMeasure)
    {
      _drawingsHelper.UploadAnyPdfDrawing(canvasDrawings.singlePageDrawing);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("SinglePage");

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

  [When(@"the estimator draws a rectangle annotation on default layer with default style")]
    public void WhenIDrawARectangleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
    }


    [When(@"the estimator selects the annotation")]
    public void WhenISelectTheAnnotation()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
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
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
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
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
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

    [When(@"the estimator draws a rectangle annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangleAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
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

    [When(@"the estimator deletes the annotation via delete key")]
    public void WhenTheEstimatorDeletesTheAnnotationWithDeleteKey()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(xyCoords); 
    }

    [Then(@"the estimator validates the toaster")]
    public void ThenTheEstimatorValidatesTheToaster()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator deletes the annotation via shift delete keys")]
    public void WhenTheEstimatorDeletesTheAnnotationWithShiftDeleteKeys()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord,
      };

      _canvasAnnotationHelper.DeleteAnnotationWithShiftDelete(xyCoords);
    }

    [When(@"the estimator deletes the annotation via context menu")]
    public void WhenTheEstimatorDeletesTheAnnotationWithContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, "delete");
    }

    [When(@"the estimator moves the annotation to a new location, leaves and returns to the canvas")]
    public void WhenTheEstimatorMovesTheAnnotationToANewLocationLeavesAndReturnsToTheCanvas()
    {
      int[] xyCoordsSelectAnnotation = {
        xy250CanvasCoordinates.xCoord,
        xy300CanvasCoordinates.yCoord,
      };

      int[] xyCoordsMoveAnnotation = {
        xy85CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,
        xy300CanvasCoordinates.yCoord,
      };

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoordsMoveAnnotation);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);
    }
    [When(@"the estimator updates layer and style to new value")]
    public void WhenTheEstimatorUpdatesLayerAndStyleToNewValue()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy300CanvasCoordinates.yCoord,
      };
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel();
      _canvasStyleHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel();
      Thread.Sleep(3000);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
     
    }

    [Then(@"the estimator validates the rectangle updated to default layer and style on the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheRectangleUpdatedToDefaultLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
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
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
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


  }
}







