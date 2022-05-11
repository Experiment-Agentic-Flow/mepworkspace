using liveCount_e2e.Helper;
using liveCount_e2e.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.TakeoffPageSteps.RectangleAnnotationSteps
{
  [Binding]
  public class RectangleAnnotationFeatureSteps
  {
    private JobsPage _jobsPage;
    private JobsHelper _jobsHelper;
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;

    public RectangleAnnotationFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper
      )
    {
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
    }



  }
}
