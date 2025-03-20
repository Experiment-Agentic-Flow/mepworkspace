using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using hcui_e2e.Steps.GraphicalTakeOffSteps;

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
    private GraphicalTakeOff_ContentSearchSteps _graphicalTakeOff_ContentSearchSteps;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private WorkspaceHelper _workspaceHelper;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private RectangleCoords xyRecCoords = new(407, 400, 507, 400);
    private string _scenarioRegionIndustry;

    public UpdateQuantityInAuditTrailAfterChangingTheWorkspace(
      AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasToasterPage canvasToasterPage,
      CommonHelper commonHelper,
      GraphicalTakeOff_ContentSearchSteps graphicalTakeOff_ContentSearchSteps,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeOffHelper graphicalTakeOffHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
      WorkspaceHelper workspaceHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasToasterPage = canvasToasterPage;
      _commonHelper = commonHelper;
      _graphicalTakeOff_ContentSearchSteps = graphicalTakeOff_ContentSearchSteps;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _workspaceHelper = workspaceHelper;
    }

    public void TakeoffALengthBasedTradeServiceItemInWorkspace(bool standardDrawingPointCoords)
    {
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[9].Source, contentData[9].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _commonHelper.CommonStepsToDrawInCanvasAndContextMenuCommit(standardDrawingPointCoords);
    }

    [Given(@"the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows")]
    public void GivenTheEstimatorDrawsADefaultScaleRectangularWorkspaceWithLengthBasedAnnotationWithinWorkspaceAndSeparatesWindows()
    {
      CreateAProjectEstimateAndUploadADrawing();
      DrawARectangularWorkspace();
      TakeoffALengthBasedTradeServiceInTheWorkspace(true);
      ClicksOnSeparateWindowsButton();
    }

    [Given(@"the estimator draws a default scale rectangular workspace with a two segment length based annotation within workspace and Separates Windows")]
    public void GivenTheEstimatorDrawsADefaultScaleRectangularWorkspaceWithATwoSegmentLengthBasedAnnotationWithinWorkspaceAndSeparatesWindows()
    {
      CreateAProjectEstimateAndUploadADrawing();
      DrawARectangularWorkspace();
      TakeoffALengthBasedTradeServiceInTheWorkspace(true, 3);
      ClicksOnSeparateWindowsButton();
    }

    [Given(@"the estimator draws a default scale rectangular workspace with length based annotation outside workspace and Separates Windows")]
    public void GivenTheEstimatorDrawsADefaultScaleRectangularWorkspaceWithLengthBasedAnnotationOutsideWorkspaceAndSeparatesWindows()
    {
      CreateAProjectEstimateAndUploadADrawing();
      DrawARectangularWorkspace();
      TakeoffALengthBasedTradeServiceInTheWorkspace(false);
      ClicksOnSeparateWindowsButton();
    }

    [When(@"the estimator updates the scale of the workspace to none default")]
    public void WhenTheEstimatorChangesTheScaleOfTheWorkspaceWhereTheAnnotationIsPresent()
    {
      PointCoords[] selectWSCoords = { new(400, 400) };
      PointCoords[] deSelectWSCoords = { new(85, 50) };

      _workspaceHelper.ChangeWorkspaceScale(selectWSCoords, deSelectWSCoords);
    }

    [When(@"the estimator changes the size of the workspace")]
    public void WhenTheEstimatorChangesTheSizeOfTheWorkspaceWhereTheAnnotationIsPresent()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(147, 324, 600, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _workspaceHelper.ResizeOrMoveWorkspace(clickAndDragCoordsHorizontal, selectWSCoords);
    }

    [When(@"the estimator deletes the workspace")]
    public void WhenTheEstimatorDeletesTheWorkspaceWhereTheAnnotationIsPresent()
    {
      PointCoords deleteCoords = new(400, 400);
      PointCoords[] selectCoords = { new(400, 400) };

      _workspaceHelper.DeleteWorkspace(deleteCoords, selectCoords);
    }

    [When(@"the estimator moves the workspace to fit the annotation")]
    [When(@"the estimator moves the workspace")]
    public void WhenTheEstimatorMovesTheWorkspaceWhereTheAnnotationIsPresent()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(153, 324, 600, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _workspaceHelper.ResizeOrMoveWorkspace(clickAndDragCoordsHorizontal, selectWSCoords);
    }

    [When(@"the estimator changes the size of the workspace to fit the annotation")]
    public void WhenTheEstimatorChangesTheSizeOfTheWorkspaceToFitTheAnnotation()
    {
      RectangleCoords clickAndDragCoordsHorizontal = new(703, 324, 1107, 324);
      PointCoords[] selectWSCoords = { new(400, 400) };

      _workspaceHelper.ResizeOrMoveWorkspace(clickAndDragCoordsHorizontal, selectWSCoords);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScale()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[61], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the workspace scale and new annotation length")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheWorkspaceScaleAndNewAnnotationLength()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[66], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and deleted point")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScaleAndDeletedPoint()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[67], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and added point")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScaleAndAddedPoint()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[68], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and with inserted point")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScaleAndWithInsertedPoint()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[61], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and exclude segment length based Trade Service item")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScaleAndExcludeSegmentLengthBasedTradeServiceItem()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[67], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and include segment length based Trade Service item")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheChangedWorkspaceScaleAndIncludeSegmentLengthBasedTradeServiceItem()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[69], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the drawing scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheDrawingScale()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[62], 0, false);
    }

    [Then(@"the length based Trade Service item is updated in the Audit Trail using the workspace scale")]
    public void ThenTheLengthBasedTradeServiceItemIsUpdatedInTheAuditTrailUsingTheWorkspaceScale()
    {
      _workspaceHelper.VerifyAuditTrail(_scenarioRegionIndustry, contentData[63], 0, false);
    }

    public void CreateAProjectEstimateAndUploadADrawing()
    {
      _graphicalTakeOff_ContentSearchSteps.GivenTheEstimatorCreatesAProjectEstimateAndUploadsADrawing();
    }

    public void DrawARectangularWorkspace()
    {
      RectangleCoords drawWSCoords = new(150, 150, 700, 650);

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", drawWSCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(null, "1/32\" = 1'");
    }

    public void TakeoffALengthBasedTradeServiceInTheWorkspace(bool standardDrawingPointCoords = true, int numberOfPoints = 2)
    {
      _commonHelper.SearchForLibraryInGraphicalTakeOff(contentData[9].Source, contentData[9].CatalogNumber);
      _commonHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _commonHelper.CommonStepsToDrawInCanvasAndContextMenuCommit(standardDrawingPointCoords, numberOfPoints);
    }

    public void ClicksOnSeparateWindowsButton()
    {
      _graphicalTakeOffHelper.SeparateWindows();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
    }
  }
}
