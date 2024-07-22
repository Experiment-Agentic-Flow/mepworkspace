using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.project.Helper;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class DeleteItemFromAuditTrailGridInPrimaryApplicationWindow
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private ProjectHelper _projectHelper;
    private int[] xyCoordsToSeletAnnotation = { 406, 340 };

    public DeleteItemFromAuditTrailGridInPrimaryApplicationWindow
    (CanvasAnnotationHelper canvasAnnotationHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    GraphicalTakeOffHelper graphicalTakeOffHelper, ProjectHelper projectHelper)
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _projectHelper = projectHelper;
    }

    [When(@"the estimator clicks on Separate Windows button")]
    public void WhenTheEstimatorClicksOnSeparateWindowsButton()
    {
      _graphicalTakeOffHelper.SeparateWindows();
    }

    [When(@"the estimator clicks on the tab with the Primary Application Window")]
    public void WhenTheEstimatorClicksOnTheTabWithThePrimaryApplicationWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
    }

    [Then(@"the annotation is also deleted from Primary Drawing Window")]
    public void ThenTheAnnotationIsAlsoDeletedFromPrimaryDrawingWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(xyCoordsToSeletAnnotation[0], xyCoordsToSeletAnnotation[1]);
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen());
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _projectHelper.DeleteAllProjects();
    }
  }
}
