using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  public class ConnectDrawingSyncFeatureSteps
  {
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private DocumentManagerPage _documentManagerPage;
    private DrawingSyncHelper _drawingSyncHelper;
    private DrawingRenameHelper _drawingRenameHelper;

    public ConnectDrawingSyncFeatureSteps
    (
    DrawingsPage drawingsPage,
    DrawingsHelper drawingsHelper,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    ScenarioContext scenarioContext,
    WaitHelper waitHelper,
    CanvasSetupHelper canvasSetupHelper,
    Spinners spinner,
    DocumentManagerPage documentManagerPage,
    DrawingSyncHelper drawingSyncHelper,
    DrawingRenameHelper drawingRenameHelper
    )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _spinner = spinner;
      _documentManagerPage = documentManagerPage;
      _drawingSyncHelper = drawingSyncHelper;
      _drawingRenameHelper = drawingRenameHelper;
    }

    [Then(@"the estimator publishes the drawing with annotations to Trimble Connect")]
    public void ThenTheEstimatorPublishesTheDrawingWithAnnotationsToTrimbleConnect()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingSyncHelper.PublishDrawingsWithAnnotationToConnect();
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      SwitchToDocumentManager();
      _documentManagerPage.WaitUntilDrawingsWithAnnotationsLinkVisible();
      _documentManagerPage.ClickDrawingsWithAnnotationsLink();
      Assert.Equal("SinglePage.pdf", _documentManagerPage.GetTextFirstDrawingName());
    }

    [Then(@"the estimator uploads individual drawings to Trimble Connect")]
    public void ThenTheEstimatorUploadsIndividualDrawingsToTrimbleConnect()
    {
      _drawingSyncHelper.UploadIndividualDrawingsToConnect();
      SwitchToDocumentManager();
      _documentManagerPage.WaitForFirstDrawingLinkVisible();
      Assert.Equal("MultiPageDrawing1.png", _documentManagerPage.GetTextFirstDrawingName());
    }

    [When(@"the estimator updates drawing names in Lcc Drawings page")]
    public void WhenTheEstimatorUpdatesDrawingNamesInLccDrawingsPage()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _drawingRenameHelper.RenameDrawingOnDrawingsPage("ConnectSync");
    }

    [Then(@"the estimator syncs updated drawing names to Trimble Connect")]
    public void ThenTheEstimatorSyncsUpdatedDrawingNamesToTrimbleConnect()
    {
      _drawingSyncHelper.SyncUpdatedDrawingNamesToConnect();
      SwitchToDocumentManager();
      _documentManagerPage.WaitForFirstDrawingLinkVisible();
      Assert.Equal("MultiPageDrawing1ConnectSync.png", _documentManagerPage.GetTextFirstDrawingName());
    }

    private void SwitchToDocumentManager()
    {
      _leftHandNavigationPanelPage.ClickDocumentManagerLink();
      _waitHelper.WaitUntilUrlContains("attachments");
      _documentManagerPage.SwitchToDocManagerIframe();
    }
  }
}
