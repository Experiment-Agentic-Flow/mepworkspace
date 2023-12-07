using liveCount_e2e.Helper;
using liveCount_e2e.Pages.DebugToolsSidePanel;
using liveCount_e2e.TestData.AlertMessages;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.EstimatingClient
{
  [Binding]
  internal class EstimatingClientFeatureSteps
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DebugToolsSidePanelPage _debugToolsSidePanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private Alerts alertMessages = JsonConvert.DeserializeObject<List<Alerts>>(File.ReadAllText(@"TestData/AlertMessages/AlertMessages.json"))[0];
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public EstimatingClientFeatureSteps
    (
      CanvasSetupHelper canvasSetupHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      DebugToolsSidePanelPage debugToolsSidePanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      WaitHelper waitHelper
    )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _debugToolsSidePanelPage = debugToolsSidePanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the canvas disabled messaging")]
    public void ThenTheEstimatorValidatesTheCanvasDisabledMessaging()
    {
      Assert.Equal(alertMessages.canvasDisabled, _debugToolsSidePanelPage.ReturnCanvasDisabledAlertText());
    }

    [Then(@"the estimator validates the estimating filters enabled messaging")]
    public void ThenTheEstimatorValidatesTheEstimatingFiltersEnabledMessaging()
    {
      Assert.Equal(alertMessages.estimatingFiltersActive, _canvasLeftHandNavigationToolbarPage.ReturnTextEstimatingFiltersEnabledWarning());
    }

    [When(@"the estimator disables the annotation canvas")]
    public void WhenTheEstimatorDisablesTheAnnotationCanvas()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClickDisableTakeoffEditingButton();
    }

    [When(@"the estimator enables estimating filters")]
    public void WhenTheEstimatorEnablesEstimatingFilters()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClickFilterAnnotationsByIdButton();
      _canvasLeftHandNavigationToolbarPage.ClickFilterAnnotationsPanelButton();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator unlinks a linked length annotation")]
    public void WhenTheEstimatorUnlinksALinkedLengthAnnotation()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.ClickSelectTakeoffButton();
      _debugToolsSidePanelPage.ClickUnlinkTakeoffAnnotationButton();
      _waitHelper.PowerNap("medium");
    }
  }
}
