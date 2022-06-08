using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Shouldly;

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
    private GraphicalTakeoffSidePanelToolbarPage _graphicalTakeoffSidePanelToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanel _graphicalTakeoffAnnotationSidePanel;

    public RectangleAnnotationFeatureSteps
      (
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffSidePanelToolbarPage graphicalTakeoffSidePanelToolbarPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanel graphicalTakeoffAnnotationSidePanel
      )
    {
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSidePanelToolbarPage = graphicalTakeoffSidePanelToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanel = graphicalTakeoffAnnotationSidePanel;
    }

    [Given(@"I upload a (.*) and set (.*)")]
    public void GivenIUploadAAndSet(string drawing, string scale)
    {
      _drawingsHelper.UploadAnyPdfDrawing(drawing);
      _drawingsHelper.ClickScaleDropdownSelectScale(1, scale);
    }

    [When(@"I draw an annotation with on (.*) with (.*)")]
    public void WhenIDrawAnAnnotationWithOnWith(string layerName, string styleName)
    {
      Points[] points = new Points[]
      {
        new Points(85, 85),
        new Points(200, 200),
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _graphicalTakeoffSidePanelToolbarPage.ClickLeftSidePanelToolbarButton("ActualSize");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", points);
    }

    [When(@"I select the annotation")]
    public void WhenISelectTheAnnotation()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(100, 150);
    }

    [Then(@"I validate (.*), (.*), (.*) and (.*) from Annotation Properties Side Panel")]
    public void ThenIValidateAndFromAnnotationPropertiesSidePanel(string styleName, string layerName, string annotation, string userName, string area, string perimeter)
    {
      _graphicalTakeoffAnnotationSidePanel.ReturnTextStyleDropdown().ShouldBe(styleName);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextStyleDropdown2().ShouldBe(styleName);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextLayerDropdown().ShouldBe(layerName);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextAnnotationType().ShouldBe(annotation);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextUserName().ShouldBe(userName);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextAreaQuantity().ShouldBe(area);
      _graphicalTakeoffAnnotationSidePanel.ReturnTextPerimeterQuantity().ShouldBe(perimeter);
    }
  }
}

