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

namespace liveCount_e2e.Steps.Annotations.RectangularWorkspace.CalibrateScale
{
  [Binding]
  internal class RectangularWorkspaceCalibrateScaleFeatureSteps
  {
    #region Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<WorkspaceData> workspace = JsonConvert.DeserializeObject<List<WorkspaceData>>(File.ReadAllText(@"TestData/WorkspaceData/WorkspaceData.json"));
    private CommonAnnotationData customStyleLayer = common[16];
    private CommonAnnotationData defaultStyleLayer = common[15];
    private WorkspaceData imperialCustomValues = workspace[1];
    private WorkspaceData imperialDefaultValues = workspace[0];
    private WorkspaceData metricCustomValues = workspace[4];
    private CommonAnnotationData type = common[12];
    private CommonAnnotationData user = common[0];
    private CanvasCoordinates xy1200CanvasCoordinates = coordinates[18];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy550CanvasCoordinates = coordinates[14];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];

    #endregion Data

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;

    public RectangularWorkspaceCalibrateScaleFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasSetupHelper canvasSetupHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
    }

    [Then(@"the estimator validates the rectangular workspace with default name and calibrated drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndCalibratedDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialDefaultValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialCustomValues.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomValues.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace with default name and calibrated drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspaceWithDefaultNameAndCalibratedDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialDefaultValues.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialCustomValues.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomValues.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a rectangular workspace with default name and calibrated scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndCalibratedScaleOnCustomLayerWithCustomStyle()
    {
      DrawBasicRectangularWorkspaceOnCustomLayerStyleWithCalibratedScale();
    }

    [When(@"the estimator draws a rectangular workspace with default name and calibrated scale on default layer with default style")]
    public void WhenTheEstimatorDrawsARectangularWorkspaceWithDefaultNameAndCalibratedScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithCalibratedScale();
    }

    [When(@"the estimator selects the rectangular workspace")]
    public void WhenTheEstimatorSelectsTheRectangularWorkspace()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    private void DrawBasicRectangularWorkspaceOnCustomLayerStyleWithCalibratedScale()
    {
      int[] xyCoords1 = { xy500CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord, xy1200CanvasCoordinates.xCoord, xy550CanvasCoordinates.yCoord, };
      int[] xyCoords2 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords1);
      _graphicalTakeoffWorkspaceHelper.CreateCalibratedWorkspaceWithParameters(xyCoords2, "50");
    }

    private void DrawBasicRectangularWorkspaceOnDefaultLayerStyleWithCalibratedScale()
    {
      int[] xyCoords1 = { xy500CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord, xy1200CanvasCoordinates.xCoord, xy550CanvasCoordinates.yCoord, };
      int[] xyCoords2 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoords1);
      _graphicalTakeoffWorkspaceHelper.CreateCalibratedWorkspaceWithParameters(xyCoords2, "50");
    }
  }
}
