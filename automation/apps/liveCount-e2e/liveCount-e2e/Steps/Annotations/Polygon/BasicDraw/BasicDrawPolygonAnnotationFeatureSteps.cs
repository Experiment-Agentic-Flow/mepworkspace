using liveCount_e2e.Helper;
using liveCount_e2e.TestData.PolygonData;
using liveCount_e2e.TestData.CommonAnnotationData;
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
    #region Private Variables

    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Data

    private static List<PolygonData> areaPerimeter = JsonConvert.DeserializeObject<List<PolygonData>>(File.ReadAllText(@"TestData/PolygonData/PolygonData.json"));
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CommonAnnotationData customStyleLayer = common[16];
    private CommonAnnotationData defaultStyleLayer = common[15];
    private PolygonData imperial = areaPerimeter[0];
    private PolygonData metric = areaPerimeter[1];
    private CommonAnnotationData type = common[9];
    private CommonAnnotationData user = common[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public BasicDrawPolygonAnnotationFeatureSteps
     (
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the polygon annotation drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesThePolygonAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperial.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperial.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(customStyleLayer.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(customStyleLayer.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(customStyleLayer.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(customStyleLayer.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(customStyleLayer.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metric.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metric.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(customStyleLayer.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(customStyleLayer.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(customStyleLayer.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(customStyleLayer.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(customStyleLayer.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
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
          Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          // commented out assert below until defect is fixed HON-24314 is fixed
          //Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperial.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperial.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(defaultStyleLayer.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(defaultStyleLayer.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(defaultStyleLayer.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(defaultStyleLayer.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(defaultStyleLayer.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          // commented out assert below until defect is fixed HON-24314 is fixed
          //Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metric.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metric.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(defaultStyleLayer.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(defaultStyleLayer.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(defaultStyleLayer.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(defaultStyleLayer.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(defaultStyleLayer.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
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
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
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
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator locks the polygon annotation via the context menu")]
    public void WhenTheEstimatorLocksThePolygonAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }
  }
}
