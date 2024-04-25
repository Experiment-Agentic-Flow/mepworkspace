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
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.BasicDraw
{
  [Binding]
  internal class PolygonWorkspaceBasicDrawFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Workspace Data

    private static List<WorkspaceData> workspace = JsonConvert.DeserializeObject<List<WorkspaceData>>(File.ReadAllText(@"TestData/WorkspaceData/WorkspaceData.json"));
    private WorkspaceData _customPolygonWSName = workspace[12];
    private WorkspaceData _imperialCustomValues = workspace[1];
    private WorkspaceData _imperialDefaultValues = workspace[0];
    private WorkspaceData _metricCustomValues = workspace[4];
    private WorkspaceData _metricDefaultValues = workspace[3];
    private WorkspaceData _polygonWSName = workspace[11];

    #endregion Workspace Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;

    #endregion Private Variables

    #region Constructor

    public PolygonWorkspaceBasicDrawFeatureSteps
      (
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
        LC_AssertHelper assertHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;

      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[10];
    }

    #endregion Constructor

    [Then(@"the estimator validates the polygon workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithCustomNameAndDefaultScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        VerifyPolygonWorkspace(_customPolygonWSName.workspaceName, _imperialDefaultValues.workspaceScale);
      }
      else
      {
        VerifyPolygonWorkspace(_customPolygonWSName.workspaceName, _metricDefaultValues.workspaceScale);
      }
    }

    [Then(@"the estimator validates the polygon workspace with default name and custom scale drawn on custom layer and style via the Annotation Properties Side Panelfor '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndCustomScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelfor(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _imperialCustomValues.workspaceScale);
      }
      else
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _metricCustomValues.workspaceScale);
      }
    }

    [Then(@"the estimator validates the polygon workspace with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _imperialDefaultValues.workspaceScale);
      }
      else
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _metricDefaultValues.workspaceScale);
      }
    }

    [Then(@"the estimator validates the polygon workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _imperialDefaultValues.workspaceScale);
      }
      else
      {
        VerifyPolygonWorkspace(_polygonWSName.workspaceName, _metricDefaultValues.workspaceScale);
      }
    }

    [When(@"the estimator draws a polygon workspace with custom name and custom '([^']*)' scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndCustomScaleOnDefaultLayerWithDefaultStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicPolygonWorkspaceOnDefaultLayerStyle(_customPolygonWSName.workspaceName, _imperialCustomValues.workspaceScale);
      }
      else
      {
        DrawBasicPolygonWorkspaceOnDefaultLayerStyle(_customPolygonWSName.workspaceName, _metricCustomValues.workspaceScale);
      }
    }

    [When(@"the estimator draws a polygon workspace with custom name and default scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithCustomNameAndDefaultScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyle(_customPolygonWSName.workspaceName);
    }

    [When(@"the estimator draws a polygon workspace with default name and custom '([^']*)' scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndCustomScaleOnCustomLayerWithCustomStyle(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        DrawBasicPolygonWorkspaceOnCustomLayerStyle(null, _imperialCustomValues.workspaceScale);
      }
      else
      {
        DrawBasicPolygonWorkspaceOnCustomLayerStyle(null, _metricDefaultValues.workspaceScale);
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

      _expectedStyleData = _customStyleData;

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

      _expectedStyleData = _defaultStyleData;

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
    }

    private void VerifyPolygonWorkspace(string name, string scale)
    {
      _assertHelper.WorkspaceAssertHelper(_expectedStyleData, _expectedAnnotationType, name, scale);
    }
  }
}
