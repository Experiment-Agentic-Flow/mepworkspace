using MEP.automation.drawingUpload.Pages;
using System.Threading;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.DrawingDownload.DrawingsPageList
{
  [Binding]
  public  class DrawingDownloadDrawingsPageListFeatureSteps
  {
    private DrawingsPage _drawingsPage;

    public DrawingDownloadDrawingsPageListFeatureSteps
    (
      DrawingsPage drawingsPage
    )
    {
      _drawingsPage = drawingsPage;
    }

    [When(@"the estimator downloads single drawing from drawings page")]
    public void WhenTheEstimatorDownloadsSingleDrawingFromDrawingsPage()
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickDownloadDrawingsButton();
      Thread.Sleep(2000);
    }

  }
}
