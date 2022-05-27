using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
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
      int[] xArray = { 85, 500 };
      int[] yArray = { 85, 500 };

 //   List<int> dani = new List<int>(2) { 500, 700 };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("rectangle", "clickAndDrag", xArray, yArray);
    }

    [Then(@"the user validate rectangle annotation properties")]
    public void ThenTheUserValidateRectangleAnnotationProperties()
    {
      //ScenarioContext.Current.Pending();
    }

    [When(@"the user launch canvas and custom style")]
    public void WhenTheUserLaunchCanvasAndCustomStyle()
    {
      //ScenarioContext.Current.Pending();
    }

    [When(@"the user draw a rectangle annotation")]
    public void WhenTheUserDrawARectangleAnnotation()
    {
      //ScenarioContext.Current.Pending();
    }


  }
}

