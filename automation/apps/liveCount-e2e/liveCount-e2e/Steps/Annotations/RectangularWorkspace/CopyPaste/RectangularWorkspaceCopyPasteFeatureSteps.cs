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

namespace liveCount_e2e.Steps.Annotations.RectangularWorkspace.CopyPaste
{
  [Binding]
  internal class RectangularWorkspaceCopyPasteFeatureSteps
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

    private ImperialWorkspace imperialRectangularWorkspaceCustom = JsonConvert.DeserializeObject<List<ImperialWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Imperial.json"))[1];

    private ImperialWorkspace imperialRectangularWorkspaceDefaults = JsonConvert.DeserializeObject<List<ImperialWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Imperial.json"))[0];

    private Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];

    private MetricWorkspace metricRectangularWorkspaceCustom = JsonConvert.DeserializeObject<List<MetricWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Metric.json"))[1];

    //Annotation Properties Data - Metric
    private MetricWorkspace metricRectangularWorkspaceDefaults = JsonConvert.DeserializeObject<List<MetricWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Metric.json"))[0];

    private ImperialWorkspace pasted1RectWorkspaceName = JsonConvert.DeserializeObject<List<ImperialWorkspace>>(File.ReadAllText(@"TestData/RectangularWorkspace/BasicDraw/Imperial.json"))[2];

    private CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];

    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    private CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public RectangularWorkspaceCopyPasteFeatureSteps
  (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasLayerHelper canvasLayerHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
    HeaderPage headerpage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    SettingsStyleHelper settingsStyleHelper,
    WaitHelper waitHelper,
    CanvasSetupHelper canvasSetupHelper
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

    [Then(@"the estimator validates the rectangular workspace pasted on different drawing with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspacePastedOnDifferentDrawingWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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

    [Then(@"the estimator validates the rectangular workspace pasted with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspacePastedWithCustomNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialRectangularWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialRectangularWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricRectangularWorkspaceCustom.workspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the rectangular workspace pasted with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspacePastedWithDefaultNameAndScaleDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(pasted1RectWorkspaceName.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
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

    [Then(@"the estimator validates the rectangular workspace pasted with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheRectangularWorkspacePastedWithDefaultNameAndScaleDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialRectangularWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(pasted1RectWorkspaceName.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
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

    [When(@"the estimator copy and pastes the rectangular workspace on different drawing")]
    [When(@"the estimator copy and pastes the rectangle annotation on a different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheRectangularWorkspaceOnDifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator copy and pastes the rectangular workspace on same drawing")]
    [When(@"the estimator copy and pastes the rectangle annotation on the same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheRectangularWorkspaceOnSameDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "copy");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator selects the workspace at pasted location")]
    [When(@"the estimator selects the area at pasted location")]
    public void WhenTheEstimatorSelectsTheWorkspaceAtPastedLocation()
    {
      int[] xyCoords = {
        xy500CanvasCoordinates.xCoord,
        xy500CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
