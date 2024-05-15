using liveCount_e2e.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingDownload
{
  [Binding]
  public class DrawingDownloadCanvasFeatureSteps
  {
    #region Data

    private CanvasToasterMessages downloadDrawing = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[4];

    #endregion Data

    #region Private Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    #endregion Private Variables

    #region Constructor

    public DrawingDownloadCanvasFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage
     )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates download toaster message")]
    public void ThenTheEstimatorValidatesDownloadToasterMessage()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadDrawing.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator downloads the active drawing from the canvas")]
    public void WhenTheEstimatorDownloadsTheActiveDrawingFromTheCanvas()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationPage.ClickDrawingDownloadButton();
    }
  }
}
