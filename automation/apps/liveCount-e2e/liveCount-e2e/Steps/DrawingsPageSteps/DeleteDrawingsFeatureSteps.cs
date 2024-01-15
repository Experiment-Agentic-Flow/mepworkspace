using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.AlertMessages;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  internal class DeleteDrawingsFeatureSteps
  {
    #region Private Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private Alerts alertMessages = JsonConvert.DeserializeObject<List<Alerts>>(File.ReadAllText(@"TestData/AlertMessages/AlertMessages.json"))[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public DeleteDrawingsFeatureSteps
    (
      CanvasSetupHelper canvasSetupHelper,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
    )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the drawing deletion completes")]
    public void ThenTheEstimatorValidatesTheDrawingDeletionCompletes()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(alertMessages.noDrawings, _drawingsPage.ReturnTextNoDrawingsMessage());
    }

    [Then(@"the estimator validates the drawing deletion is restricted")]
    public void ThenTheEstimatorValidatesTheDrawingDeletionIsRestricted()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(alertMessages.drawingDeleteRestricted, _drawingsPage.ReturnTextDrawingRestrictedPrompt());
    }

    [When(@"the estimator deletes a drawing with annotations")]
    public void WhenTheEstimatorDeletesADrawingWithAnnotations()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _waitHelper.PowerNap("large");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.PowerNap("large");
      _drawingsHelper.DeleteDrawings();
    }

    [When(@"the estimator deletes a drawing with no annotations")]
    public void WhenTheEstimatorDeletesADrawingWithNoAnnotations()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _waitHelper.PowerNap("large");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.PowerNap("large");
      _drawingsHelper.DeleteDrawings();
      _drawingsPage.ClickConfirmDrawingDeleteButton();
    }
  }
}
