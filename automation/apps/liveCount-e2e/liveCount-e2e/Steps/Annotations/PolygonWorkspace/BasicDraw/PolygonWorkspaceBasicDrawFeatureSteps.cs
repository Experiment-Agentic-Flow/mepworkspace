using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.PolygonWorkspace.BasicDraw;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.BasicDraw
{
  [Binding]
  internal class PolygonWorkspaceBasicDrawFeatureSteps
  {
    #region Private Variables

    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<ImperialPolygonWorkspace> imperial = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"));
    private static List<MetricPolygonWorkspace> metric = JsonConvert.DeserializeObject<List<MetricPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Metric.json"));
    private AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    private Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];
    private ImperialPolygonWorkspace imperialPolygonWorkspaceCustom = imperial[1];
    private ImperialPolygonWorkspace imperialPolygonWorkspaceDefaults = imperial[0];
    private Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];
    private MetricPolygonWorkspace metricPolygonWorkspaceCustom = metric[1];
    private MetricPolygonWorkspace metricPolygonWorkspaceDefaults = metric[0];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public PolygonWorkspaceBasicDrawFeatureSteps
      (
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper
      )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the polygon workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithCustomNameAndDefaultScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(imperialPolygonWorkspaceCustom.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
    }

    [Then(@"the estimator validates the polygon workspace with default name and custom scale drawn on custom layer and style via the Annotation Properties Side Panelfor '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndCustomScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelfor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(imperialPolygonWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(metricPolygonWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the polygon workspace with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the polygon workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a polygon workspace with custom name and custom '([^']*)' scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndCustomScaleOnDefaultLayerWithDefaultStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicPolygonWorkspaceOnDefaultLayerStyle("Custom Rect WS", "1/32\" = 1'");
      }
      else
      {
        DrawBasicPolygonWorkspaceOnDefaultLayerStyle("Custom Rect WS", "1 : 2500");
      }
    }

    [When(@"the estimator draws a polygon workspace with custom name and default scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndDefaultScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyle("Custom Polygon WS");
    }

    [When(@"the estimator draws a polygon workspace with default name and custom '([^']*)' scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndCustomScaleOnCustomLayerWithCustomStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicPolygonWorkspaceOnCustomLayerStyle(null, "1/32\" = 1'");
      }
      else
      {
        DrawBasicPolygonWorkspaceOnCustomLayerStyle(null, "1 : 1000");
      }
    }

    [When(@"the estimator draws a polygon workspace with default name and scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndScaleOnCustomLayerWithCustomStyle()
    {
      DrawBasicPolygonWorkspaceOnCustomLayerStyle();
    }

    [When(@"the estimator draws a polygon workspace with default name and scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyle();
    }

    [When(@"the estimator locks the polygon workspace annotation via the context menu")]
    public void WhenTheEstimatorLocksThePolygonWorkspaceAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy450CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawBasicPolygonWorkspaceOnCustomLayerStyle(string name = null, string scale = null)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy450CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }

    private void DrawBasicPolygonWorkspaceOnDefaultLayerStyle(string name = null, string scale = null)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy450CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }
  }
}
