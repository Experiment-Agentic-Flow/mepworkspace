using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff;
using MEP.automation.graphicalTakeoff.Helper;
using System.Collections.Generic;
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
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;

    public RectangleAnnotationFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper

      )
    {
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
    }

    [Given(@"the user uploads a (.*) with (.*) and assign a drawing (.*)")]
    public void GivenTheUserUploadsAWithAndAssignADrawing(string drawing, int pages, string scale)
    {
      _drawingsHelper.UploadAnyPdfDrawing(drawing);
      _drawingsHelper.ClickScaleDropdownSelectScale(1, scale);
    }

    [When(@"the user launch canvas and draw a rectangle annotation")]
    public void WhenTheUserLaunchCanvasAndDrawARectangleAnnotation()
    {
      Points[] points = new Points[]
      {
        new Points(85, 85),
        new Points(500, 500),
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("rectangle", "clickAndDrag", points);
    }

    [Then(@"the user validate rectangle annotation properties")]
    public void ThenTheUserValidateRectangleAnnotationProperties()
    {
      //ScenarioContext.Current.Pending();
    }

  }
}

