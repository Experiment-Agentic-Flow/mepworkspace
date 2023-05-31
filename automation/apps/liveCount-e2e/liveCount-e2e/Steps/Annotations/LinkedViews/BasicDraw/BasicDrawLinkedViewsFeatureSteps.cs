using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.Arrow.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedViews.BasicDraw
{
  [Binding]
  class BasicDrawLinkedViewsFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    //Annotation Properties Data - Imperial
    Imperial annotationPropertiesImperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Arrow/BasicDraw/Imperial.json"))[0];
    Imperial annotationPropertiesImperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Arrow/BasicDraw/Imperial.json"))[1];

    //Annotation Properties Data - Metric
    Metric annotationPropertiesMetricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Arrow/BasicDraw/Metric.json"))[0];
    Metric annotationPropertiesMetricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Arrow/BasicDraw/Metric.json"))[1];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public BasicDrawLinkedViewsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasSnackbarPage canvasSnackbarPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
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
      _canvasSnackbarPage = canvasSnackbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws a linked view on same drawing")]
    public void WhenTheEstimatorDrawsALinkedViewOnSameDrawing()
    {
      int[] xyCoords = {xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord};
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("LinkedView", "Click", xyCoords);
      _canvasSnackbarPage.ClickSnackbarNextButton();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    [When(@"the estimator retrieves the linked view on same drawing")]
    public void WhenTheEstimatorRetrievesTheLinkedViewOnSameDrawing()
    {
   
    }



  }
}
