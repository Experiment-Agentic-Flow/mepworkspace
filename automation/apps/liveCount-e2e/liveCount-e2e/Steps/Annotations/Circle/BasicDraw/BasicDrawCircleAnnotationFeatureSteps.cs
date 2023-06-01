using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Circle.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Circle.BasicDraw
{
  [Binding]
  class BasicDrawCircleAnnotationFeatureSteps
  {
    // Data
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[0];
    Common commonCircleData = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/Circle/Common.json"))[0];
    Imperial imperialCircleData = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Circle/BasicDraw/Imperial.json"))[0];
    Metric metricCircleData = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Circle/BasicDraw/Metric.json"))[0];
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public BasicDrawCircleAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [When(@"the estimator draws a circle annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsACircleAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
    }

    [Then(@"the estimator validates the circle annotation drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonCircleData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCircleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialCircleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCircleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricCircleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

      [When(@"the estimator draws a circle annotation on custom layer with custom style")]
      public void WhenTheEstimatorDrawsACircleAnnotationOnCustomLayerWithCustomStyle()
      {
        int[] xyCoords = {
          xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
          xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
        };
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
      }

    [Then(@"the estimator validates the circle annotation drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(commonCircleData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonCircleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonCircleData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCircleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialCircleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCircleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricCircleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }




  }
}
