using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.PolygonWorkspace.BasicDraw;
using liveCount_e2e.TestData.PolygonWorkspace.CalibrateScale;
using liveCount_e2e.TestData.RectangularWorkspace.BasicDraw;
using liveCount_e2e.TestData.RectangularWorkspace.CalibrateScale;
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
using Xunit.Sdk;

namespace liveCount_e2e.Steps.Annotations.PolygonWorkspace.CalibrateScale
{
  [Binding]
  internal class PolygonWorkspaceCalibrateScaleFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];
    CanvasCoordinates xy450CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[15];
    CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];
    CanvasCoordinates xy550CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[14];
    CanvasCoordinates xy700CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[16];
    CanvasCoordinates xy900CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[17];
    CanvasCoordinates xy1200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[18];

    //Annotation Properties Data - Imperial
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    ImperialPolygonWorkspace imperialPolygonWorkspaceDefaults = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[0];
    ImperialPolygonWorkspace imperialPolygonWorkspaceCustom = JsonConvert.DeserializeObject<List<ImperialPolygonWorkspace>>(File.ReadAllText(@"TestData/PolygonWorkspace/BasicDraw/Imperial.json"))[1];
    ImperialWorkspaceCalibrated imperialCalibratedPolygonWorkspace = JsonConvert.DeserializeObject<List<ImperialWorkspaceCalibrated>>(File.ReadAllText(@"TestData/PolygonWorkspace/CalibrateScale/Imperial.json"))[0];
    Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];

    //Annotation Properties Data - Metric
    MetricWorkspaceCalibrated metricCalibratedPolygonWorkspace = JsonConvert.DeserializeObject<List<MetricWorkspaceCalibrated>>(File.ReadAllText(@"TestData/PolygonWorkspace/CalibrateScale/Metric.json"))[0];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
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

    public PolygonWorkspaceCalibrateScaleFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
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
      _canvasAnnotationHelper = canvasAnnotationHelper;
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

    [When(@"the estimator draws a Polygon workspace with default name and calibrated scale on default layer with default style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndCalibratedScaleOnDefaultLayerWithDefaultStyle()
    {
      DrawBasicPolygonWorkspaceOnDefaultLayerStyleWithCalibratedScale();
    }

    [When(@"the estimator selects the Polygon workspace")]
    public void WhenTheEstimatorSelectsThePolygonWorkspace()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the Polygon workspace with default name and calibrated drawn on default layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndCalibratedDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(annotationPropertiesImperial.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialCalibratedPolygonWorkspace.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCalibratedPolygonWorkspace.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a Polygon workspace with default name and calibrated scale on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAPolygonWorkspaceWithDefaultNameAndCalibratedScaleOnCustomLayerWithCustomStyle()
    {
      DrawBasicPolygonWorkspaceOnCustomLayerStyleWithCalibratedScale();
    }

    [Then(@"the estimator validates the Polygon workspace with default name and calibrated drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonWorkspaceWithDefaultNameAndCalibratedDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(imperialPolygonWorkspaceDefaults.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(imperialPolygonWorkspaceDefaults.workspaceName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(imperialCalibratedPolygonWorkspace.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCalibratedPolygonWorkspace.calibratedWorkspaceScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }



    private void DrawBasicPolygonWorkspaceOnDefaultLayerStyleWithCalibratedScale()
      {
      int[] xyCoords1 = {
        xy500CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
        xy1200CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
        xy1200CanvasCoordinates.xCoord, xy700CanvasCoordinates.yCoord,
        xy500CanvasCoordinates.xCoord, xy700CanvasCoordinates.yCoord
      };
      int[] xyCoords2 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateCalibratedWorkspaceWithParameters(xyCoords2, "50");
  }

    private void DrawBasicPolygonWorkspaceOnCustomLayerStyleWithCalibratedScale()
    {
        int[] xyCoords1 = {
          xy500CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
          xy1200CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord,
          xy1200CanvasCoordinates.xCoord, xy700CanvasCoordinates.yCoord,
          xy500CanvasCoordinates.xCoord, xy700CanvasCoordinates.yCoord
        };
        int[] xyCoords2 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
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
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffWorkspaceHelper.CreateCalibratedWorkspaceWithParameters(xyCoords2, "50");
    }

  }
}
