using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.PolygonWorkspace.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Sdk;

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.CopyPaste
{
  [Binding]
  internal class PolygonWorkspaceCopyPasteFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    private CanvasContextMenuHelper _canvasContextMenuHelper;

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;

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

    //Annotation Properties Data - Imperial
    private AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];

    private Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];

    private ImperialPolygonWorkspace imperialPolygonWorkspaceCustom = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[1];

    private ImperialPolygonWorkspace imperialPolygonWorkspaceDefaults = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[0];

    private Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];

    private MetricPolygonWorkspace metricPolygonWorkspaceCustom = JsonConvert.DeserializeObject<List<MetricPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Metric.json"))[1];

    //Annotation Properties Data - Metric
    private MetricPolygonWorkspace metricPolygonWorkspaceDefaults = JsonConvert.DeserializeObject<List<MetricPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Metric.json"))[0];

    private ImperialPolygonWorkspace pasted1PolygonWorkspaceName = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[2];

    private CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];

    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    private CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];

    private CanvasCoordinates xy550CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[14];

    private CanvasCoordinates xy700CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[16];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public PolygonWorkspaceCopyPasteFeatureSteps
  (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasLayerHelper canvasLayerHelper,
    CanvasSetupHelper canvasSetupHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
    HeaderPage headerpage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    SettingsStyleHelper settingsStyleHelper,
    WaitHelper waitHelper
  )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      _canvasSetupHelper = canvasSetupHelper;
    }

    [Then(@"the estimator validates the polygon workspace pasted on different drawing with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspacePastedOnDifferentDrawingWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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

    [Then(@"the estimator validates the polygon workspace pasted with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspacePastedWithCustomNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialPolygonWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the polygon workspace pasted with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspacePastedWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(pasted1PolygonWorkspaceName.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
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

    [Then(@"the estimator validates the polygon workspace pasted with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspacePastedWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(pasted1PolygonWorkspaceName.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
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

    [When(@"the estimator copy and pastes the polygon workspace on different drawing")]
    [When(@"the estimator copy and pastes the polygon annotation on different drawing")]
    [When(@"the estimator copy and pastes the unlinked area annotation on different drawing")]
    [When(@"the estimator copy and pastes the linked area annotation on different drawing")]
    [When(@"the estimator copy and pastes the circle annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesThePolygonWorkspaceOnDifferentDrawing()
    {
      int[] xyCoords = {
        xy550CanvasCoordinates.yCoord,
        xy500CanvasCoordinates.yCoord,
      };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _waitHelper.PowerNap("large");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator copy and pastes the Polygon workspace on same drawing")]
    [When(@"the estimator copy and pastes the polygon annotation on same drawing")]
    [When(@"the estimator copy and pastes the unlinked area annotation on same drawing")]
    [When(@"the estimator copy and pastes the linked area annotation on same drawing")]
    [When(@"the estimator copy and pastes the circle annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesThePolygonWorkspaceOnSameDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
    }
  }
}
