using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;


namespace liveCount_e2e.Helper
{
  public class DrawingSyncHelper
  {
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private DocumentManagerPage _documentManagerPage;

    public DrawingSyncHelper
    (
    DrawingsPage drawingsPage,
    DrawingsHelper drawingsHelper,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    ScenarioContext scenarioContext,
    WaitHelper waitHelper,
    CanvasSetupHelper canvasSetupHelper,
    Spinners spinner,
    DocumentManagerPage documentManagerPage
    )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _spinner = spinner;
      _documentManagerPage = documentManagerPage;
    }

    public void PublishDrawingsWithAnnotationToConnect()
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickTrimbleConnectButton();
      _drawingsPage.WaitForPublishWithAnnotationsToTrimbleConnectButton();
      _drawingsPage.ClickPublishWithAnnotationsToTrimbleConnect();
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _drawingsPage.WaitForPublishButtonClickable();
      _drawingsPage.ClickPublishButton();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForMepBlueSpinnerToBeInvisible();
    }

    public void UploadIndividualDrawingsToConnect()
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickTrimbleConnectButton();
      _drawingsPage.WaitForUploadIndividualDrawingsClickable();
      _drawingsPage.ClickUploadIndividualDrawingsToConnect();
      _drawingsPage.WaitForDrawingSyncToasterText("4 have been uploaded");
    }

    public void SyncUpdatedDrawingNamesToConnect()
    {
      _drawingsPage.ClickTrimbleConnectButton();
      _drawingsPage.WaitForSyncDrawingsNameToTrimbleConnectButton();
      _drawingsPage.ClickSyncDrawingsNameToTrimbleConnect();
    }
  }
}

