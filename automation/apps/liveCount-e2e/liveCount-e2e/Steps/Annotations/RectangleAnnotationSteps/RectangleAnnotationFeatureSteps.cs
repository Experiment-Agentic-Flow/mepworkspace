using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffPageSteps.RectangleAnnotationSteps
{
  [Binding]
  public class RectangleAnnotationFeatureSteps
  {
    //Data
    DrawingScale imperialScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/DrawingScale.json"))[0];
    DrawingScale metricScales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/DrawingScale.json"))[1];
    CanvasDrawings canvasDrawings = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[0];
    AnnotationProperties annotationPropertiesMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[1];
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    public RectangleAnnotationFeatureSteps
      (
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
      )
    {
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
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

    [Then(@"the estimator validates the rectangle Annotation Properties Side Panel for (.*)")]
    public void ThenIValidateTheRectangleAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperial.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperial.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetric.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetric.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetric.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetric.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}

