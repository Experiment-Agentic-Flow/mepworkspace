using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using MEP.automation.core.Helper;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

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

    [Given(@"I upload the drawing and set (.*) scale")]
    public void GivenIUploadTheDrawingAndSetScale(string unitOfMeasure)
    {
      _drawingsHelper.UploadAnyPdfDrawing(canvasDrawings.singlePageDrawing);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded(1);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.ClickScaleDropdownSelectScale(1, imperialScales.oneEighthToOne);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.ClickScaleDropdownSelectScale(1, metricScales.oneTo500);
          break;
        default:
          break;
      }
    }

  [When(@"I draw a rectangle annotation on default layer with default style")]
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


    [When(@"I select the annotation")]
    public void WhenISelectTheAnnotation()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"I validate the Annotation Properties Side Panel for (.*)")]
    public void ThenIValidateTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesImperial.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesImperial.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesImperial.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesImperial.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity().ShouldBe(annotationPropertiesImperial.area);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity().ShouldBe(annotationPropertiesImperial.perimeter);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(annotationPropertiesMetric.style);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(annotationPropertiesMetric.layer);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotationPropertiesMetric.annotationType);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUnlinkedState().ShouldBe(annotationPropertiesImperial.linkedState);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(annotationPropertiesMetric.userName);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity().ShouldBe(annotationPropertiesMetric.area);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity().ShouldBe(annotationPropertiesMetric.perimeter);
          break;
        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}

