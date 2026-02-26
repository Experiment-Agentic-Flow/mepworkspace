using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class DeleteAnnotationFromPrimaryDrawingWindow
  {
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private ProjectHelper _projectHelper;
    private EstimateLineItemData _cancelContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[0];

    PointCoords singlePoint = new(407, 400);
    PointCoords[] singlePointCoordsSelection = { new(149, 145) };
    RectangleCoords xyRecCoords = new(185, 157, 433, 437);

    public DeleteAnnotationFromPrimaryDrawingWindow
    (AuditTrailPage auditTrailPage, CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    GraphicalTakeOffHelper graphicalTakeOffHelper, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _projectHelper = projectHelper;
    }

    [When(@"the estimator deletes using shift the annotation")]
    public void WhenTheEstimatorDeletesUsingShiftTheAnnotation()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _graphicalTakeOffHelper.DeleteAnnotationWithShiftDelete(singlePoint);
    }

    [When(@"the estimator deletes from context menu the annotation")]
    public void WhenTheEstimatorDeletesFromContextMenuTheAnnotation()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeOffHelper.DeleteAnnotationFromContextMenu(singlePointCoordsSelection, "delete");
    }

    [When(@"the estimator cancels delete the annotation")]
    public void WhenTheEstimatorCancelsDeleteTheAnnotation()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeOffHelper.CancelDeleteAnnotation(singlePointCoordsSelection, "delete");
    }

    [Then(@"the annotation is deleted from the Primary Window")]
    public void ThenTheAnnotationIsDeletedFromThePrimaryWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.WaitForNoDataTextToBeVisible();
      Assert.Contains(_cancelContent.NoData, _auditTrailPage.ReturnTextForNoData());
      _graphicalTakeOffHelper.CombineWindows();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the annotation is not deleted from the Primary Window")]
    public void ThenTheAnnotationIsNotDeletedFromThePrimaryWindow()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      Assert.Equal(1, _auditTrailPage.ReturnNoOfRowsInGrid());
      _graphicalTakeOffHelper.CombineWindows();
      _projectHelper.DeleteAllProjects();
    }
  }
}
