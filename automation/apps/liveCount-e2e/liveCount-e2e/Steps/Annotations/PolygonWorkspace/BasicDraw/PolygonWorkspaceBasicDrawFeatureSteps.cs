using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.PolygonWorkspace.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.BasicDraw
{
  [Binding]
  class PolygonWorkspaceBasicDrawFeatureSteps
  {

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];
    CanvasCoordinates xy450CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[15];
    CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];

    //Annotation Properties Data - Imperial
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    ImperialPolygonWorkspace imperialPolygonWorkspaceDefaults = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[0];
    ImperialPolygonWorkspace imperialPolygonWorkspaceCustom = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[1];
    Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];

    //Annotation Properties Data - Metric
    MetricPolygonWorkspace metricPolygonWorkspaceDefaults = JsonConvert.DeserializeObject<List<MetricPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Metric.json"))[0];
    MetricPolygonWorkspace metricPolygonWorkspaceCustom = JsonConvert.DeserializeObject<List<MetricPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Metric.json"))[1];
    Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public PolygonWorkspaceBasicDrawFeatureSteps
      (
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,  
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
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
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws a polygon workspace with default name and scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyle();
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

    [When(@"the estimator draws a polygon workspace with default name and scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndScaleOnCustomLayerWithCustomStyle()
    {
      DrawBasicPolygonWorkspaceOnCustomLayerStyle();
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

    [When(@"the estimator draws a polygon workspace with custom name and default scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndDefaultScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyle("Custom Polygon WS"); 
    }

    [Then(@"the estimator validates the polygon workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithCustomNameAndDefaultScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(imperialPolygonWorkspaceCustom.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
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

    private void DrawBasicPolygonWorkspaceOnCustomLayerStyle(string name = null, string scale = null)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy450CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
      };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }

  }
}
