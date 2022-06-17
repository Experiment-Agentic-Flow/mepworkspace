using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.drawingUpload.Helper;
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
    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public RectangleAnnotationFeatureSteps
      (
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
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
      Point[] points = new Point[]
      {
        new Point(85, 85),
        new Point(200, 200),
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickLeftSidePanelToolbarButton("ActualSize");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", points);
    }

    [When(@"I select the annotation")]
    public void WhenISelectTheAnnotation()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(100, 150);
    }

    [Then(@"I validate (.*), (.*), (.*), (.*), (.*), and (.*) from Annotation Properties Side Panel")]
    public void ThenIValidateAndFromAnnotationPropertiesSidePanel(string styleName, string layerName, string annotation, string userName, string area, string perimeter)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown().ShouldBe(styleName);
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown().ShouldBe(layerName);
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType().ShouldBe(annotation);
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName().ShouldBe(userName);
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity().ShouldBe(area);
      _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity().ShouldBe(perimeter);
    }
  }
}

