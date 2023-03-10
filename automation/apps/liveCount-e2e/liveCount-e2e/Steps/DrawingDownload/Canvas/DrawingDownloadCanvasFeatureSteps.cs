using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingDownload.Canvas
{
  [Binding]
  public  class DrawingDownloadCanvasFeatureSteps
  {
    // Toaster Message Text
    CanvasToasterMessages downloadDrawing = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[4];

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingDownloadHelper _drawingDownloadHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public DrawingDownloadCanvasFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DrawingDownloadHelper drawingDownloadHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingDownloadHelper = drawingDownloadHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator downloads the active drawing from the canvas")]
    public void WhenTheEstimatorDownloadsTheActiveDrawingFromTheCanvas()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationPage.ClickDrawingDownloadButton();
    }

    [Then(@"the estimator validates download toaster message")]
    public void ThenTheEstimatorValidatesDownloadToasterMessage()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadDrawing.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the file is saved at location")]
    public void ThenTheEstimatorValidatesTheFileIsSavedAtLocation()
    {
      Assert.True(_drawingDownloadHelper.CheckFileDownloaded("SinglePage.pdf"));
    }
  }
}
