using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using liveCount_e2e.Helper;

namespace liveCount_e2e.Steps.AnnotationsPageSteps.LinkedLengthAnnotationSteps
{
  [Binding]
  class LinkedLengthAnnotationFeatureSteps
  {
    // Toaster Message Text
    CanvasToasterMessages invalidMergeOnSameAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[0];

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Annotation Properties Data

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;

    public LinkedLengthAnnotationFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerpage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      SettingsStyleHelper settingsStyleHelper,
      UserSettingsHelper userSettingsHelper,
      WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

  }
}
