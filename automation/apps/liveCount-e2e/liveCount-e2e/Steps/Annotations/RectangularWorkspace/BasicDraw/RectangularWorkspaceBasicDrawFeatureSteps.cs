using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.RectangularWorkspace.BasicDraw;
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

namespace liveCount_e2e.Steps.Annotations.RectangularWorkspace.BasicDraw
{
  [Binding]
  internal class RectangularWorkspaceBasicDrawFeatureSteps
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
    private static List<ImperialWorkspace> imperial = JsonConvert.DeserializeObject<List<ImperialWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Imperial.json"));
    private static List<MetricWorkspace> metric = JsonConvert.DeserializeObject<List<MetricWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Metric.json"));
    private AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    private Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];
    private ImperialWorkspace imperialRectangularWorkspaceCustom = imperial[1];
    private ImperialWorkspace imperialRectangularWorkspaceDefaults = imperial[0];
    private Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];
    private MetricWorkspace metricRectangularWorkspaceCustom = metric[1];
    private MetricWorkspace metricRectangularWorkspaceDefaults = metric[0];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public RectangularWorkspaceBasicDrawFeatureSteps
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

    [Then(@"the estimator validates the rectangular workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithCustomNameAndDefaultScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(imperialRectangularWorkspaceCustom.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
    }

    [Then(@"the estimator validates the rectangular workspace with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithCustomNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and custom scale drawn on custom layer and style via the Annotation Properties Side Panelfor (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndCustomScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelfor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(imperialRectangularWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(metricRectangularWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricRectangularWorkspaceDefaults.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a rectangular workspace with custom name and custom (.*)scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithCustomNameAndCustomScaleOnDefaultLayerWithDefaultStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithParameters("Custom Rect WS", "1/32\" = 1'");
      }
      else
      {
        DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithParameters("Custom Rect WS", "1 : 2500");
      }
    }

    [When(@"the estimator draws a rectangular workspace with custom name and default scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithCustomNameAndDefaultScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithParameters("Custom Rect WS");
    }

    [When(@"the estimator draws a rectangular workspace with default name and custom (.*)scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndCustomScaleOnCustomLayerWithCustomStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicRectangularWorkspaceOnCustomLayerStyleWithParameters(null, "1/32\" = 1'");
      }
      else
      {
        DrawBasicRectangularWorkspaceOnCustomLayerStyleWithParameters(null, "1 : 1000");
      }
    }

    [When(@"the estimator draws a rectangular workspace with default name and scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndScaleOnCustomLayerWithCustomStyle()
    {
      DrawBasicRectangularWorkspaceOnCustomLayerStyleWithParameters();
    }

    [When(@"the estimator draws a rectangular workspace with default name and scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithParameters();
    }

    [When(@"the estimator locks the rectangular workspace annotation via the context menu")]
    public void WhenTheEstimatorLocksTheRectangularWorkspaceAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawBasicRectangularWorkspaceOnCustomLayerStyleWithParameters(string name = null, string scale = null)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }

    private void DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithParameters(string name = null, string scale = null)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }
  }
}
