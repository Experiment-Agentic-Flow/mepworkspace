using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Circle.BasicDraw;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Circle.BasicDraw
{
  [Binding]
  internal class BasicDrawCircleAnnotationFeatureSteps
  {
    #region Private Variables

    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[0];
    private Common commonCircleData = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/Circle/Common.json"))[0];
    private Imperial imperialCircleData = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Circle/BasicDraw/Imperial.json"))[0];
    private Metric metricCircleData = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Circle/BasicDraw/Metric.json"))[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public BasicDrawCircleAnnotationFeatureSteps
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

    [Then(@"the estimator validates the circle annotation drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonCircleData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      // commented out assert below until defect is fixed HON-24314 is fixed
      //Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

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

    [When(@"the estimator locks the circle annotation via the context menu")]
    public void WhenTheEstimatorLocksTheCircleAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
          xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
          xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
        };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }
  }
}
