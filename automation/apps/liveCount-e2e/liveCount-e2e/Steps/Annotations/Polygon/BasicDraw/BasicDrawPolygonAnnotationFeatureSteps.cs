using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.Polygon.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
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
    private CanvasLayerHelper _canvasLayerHelper;

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    private CanvasSetupHelper _canvasSetupHelper;

    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    private HeaderPage _headerPage;

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    private SettingsStyleHelper _settingsStyleHelper;

    private WaitHelper _waitHelper;

    private Imperial annotationPropertiesImperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Polygon/BasicDraw/Imperial.json"))[1];

    //Annotation Properties Data - Imperial
    private Imperial annotationPropertiesImperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Polygon/BasicDraw/Imperial.json"))[0];

    private Metric annotationPropertiesMetricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Polygon/BasicDraw/Metric.json"))[1];

    //Annotation Properties Data - Metric
    private Metric annotationPropertiesMetricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Polygon/BasicDraw/Metric.json"))[0];

    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public BasicDrawPolygonAnnotationFeatureSteps
     (
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HeaderPage headerpage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator validates the polygon annotation drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesThePolygonAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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

    [Then(@"the estimator validates the polygon annotation drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesThePolygonAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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

    [When(@"the estimator draws a polygon annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //xy coordonates
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a polygon annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //xy coordonates
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
