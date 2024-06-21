using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.WorkspaceData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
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
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;

    #endregion Private Variables

    #region Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<WorkspaceData> workspace = JsonConvert.DeserializeObject<List<WorkspaceData>>(File.ReadAllText(@"TestData/WorkspaceData/WorkspaceData.json"));
    private CommonAnnotationData customStyleLayer = common[16];
    private CommonAnnotationData defaultStyleLayer = common[15];
    private WorkspaceData imperialCustomValues = workspace[1];
    private WorkspaceData imperialDefaultValues = workspace[0];
    private WorkspaceData metricCustomValues = workspace[4];
    private WorkspaceData metricDefaultValues = workspace[3];
    private CommonAnnotationData type = common[12];
    private CommonAnnotationData user = common[0];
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
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper
      )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the rectangular workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithCustomNameAndDefaultScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(imperialCustomValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
    }

    [Then(@"the estimator validates the rectangular workspace with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithCustomNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialDefaultValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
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
          Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(imperialCustomValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(metricCustomValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialDefaultValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialDefaultValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultValues.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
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
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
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
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }
  }
}
