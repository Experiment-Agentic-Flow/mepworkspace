using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using MEP.automation.graphicalTakeoff.Pages;
using hcui_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class UpdateQuantityInAuditTrailAfterChangingTheWorkspace
  {
    private AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private CommonHelper _commonHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private RectangleCoords xyRecCoords = new(407, 400, 507, 400);
    private string _scenarioRegionIndustry;

    public UpdateQuantityInAuditTrailAfterChangingTheWorkspace(
      AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasToasterPage canvasToasterPage,
      CommonHelper commonHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeOffHelper graphicalTakeOffHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper
    )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
    }

    [Given(@"the estimator draws a rectangular workspace")]
    public void GivenTheEstimatorDrawsARectangularWorkspace()
    {
      RectangleCoords drawWSCoords = new(150, 150, 700, 500);

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", drawWSCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(null, "1/32\" = 1'");
    }

    [Given(@"the estimator takeoff a length based Trade Service in the workspace")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceInTheWorkspace()
    {
      TakeoffALengthBasedTradeServiceItemInWorkspace(true);
    }

    public void TakeoffALengthBasedTradeServiceItemInWorkspace(bool standardDrawingPointCoords)
    {
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[9].Source, contentData[9].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _commonHelper.CommonStepsToDrawInCanvasAndContextMenuCommit(standardDrawingPointCoords);
    }

    [Given(@"the estimator takeoff a length based Trade Service outside the workspace")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceOutsideTheWorkspace()
    {
      TakeoffALengthBasedTradeServiceItemInWorkspace(false);
    }

    [Given(@"the estimator clicks on Separate Windows button")]
    public void GivenTheEstimatorClicksOnSeparateWindowsButton()
    {
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
    }

    [When(@"the estimator changes the scale of the workspace where the annotation is present")]
    public void WhenTheEstimatorChangesTheScaleOfTheWorkspaceWhereTheAnnotationIsPresent()
    {
      PointCoords[] selectWSCoords = { new(400, 400) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel("Imperial (feet, inches)");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
    }

    [When(@"the estimator changes the size of the workspace where the annotation is present")]
    public void WhenTheEstimatorChangesTheSizeOfTheWorkspaceWhereTheAnnotationIsPresent()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(147, 324, 600, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontal);
    }

    [When(@"the estimator deletes the workspace where the annotation is present")]
    public void WhenTheEstimatorDeletesTheWorkspaceWhereTheAnnotationIsPresent()
    {
      PointCoords deleteCoords = new(400, 400);
      PointCoords[] selectCoords = { new(400, 400) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteCoords);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
    }

    [When(@"the estimator moves the workspace to fit the annotation")]
    [When(@"the estimator moves the workspace where the annotation is present")]
    public void WhenTheEstimatorMovesTheWorkspaceWhereTheAnnotationIsPresent()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(153, 324, 600, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontal);
    }

    [When(@"the estimator changes the size of the workspace to fit the annotation")]
    public void WhenTheEstimatorChangesTheSizeOfTheWorkspaceToFitTheAnnotation()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(703, 324, 1107, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(clickAndDragCoordsHorizontal);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScale()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[56], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the drawing scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheDrawingScale()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[57], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the workspace scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheWorkspaceScale()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[58], 0, false);
    }
  }
}
