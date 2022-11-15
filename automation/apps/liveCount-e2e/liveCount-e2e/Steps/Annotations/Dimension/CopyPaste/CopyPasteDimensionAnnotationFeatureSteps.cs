using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using System.Threading;

namespace liveCount_e2e.Steps.Annotations.Dimension.CopyPaste
{
  [Binding]
  class CopyPasteDimensionAnnotationFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];

    //Annotation Properties Data - Common
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];

    //Annotation Properties Data - Imperial 
    AnnotationProperties basicDimensionPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/Dimension/BasicDraw/Imperial.json"))[0];
    AnnotationProperties polarDimensionPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/Dimension/BasicDraw/Imperial.json"))[1];

    //Annotation Properties Data - Metric 
    AnnotationProperties basicDimensionPropertiesMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/Dimension/BasicDraw/Metric.json"))[0];
    AnnotationProperties polarDimensionPropertiesMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/Dimension/BasicDraw/Metric.json"))[1];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    public CopyPasteDimensionAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HeaderPage headerpage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     UserSettingsPage userSettingsPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator copy and pastes the dimension annotation on same drawing")]
    public void WhenTheEstimatorCopyAndPastesTheDimensionAnnotationOnSameDrawing()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord };
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
    }

    [When(@"the estimator copy and pastes the dimension annotation on different drawing")]
    public void WhenTheEstimatorCopyAndPastesTheDimensionAnnotationOnDifferentDrawing()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord, "paste");
    }



  }
}
