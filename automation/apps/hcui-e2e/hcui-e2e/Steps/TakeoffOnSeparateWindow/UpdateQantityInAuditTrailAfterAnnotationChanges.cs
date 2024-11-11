using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using MEP.automation.graphicalTakeoff.Pages;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffOnSeparateWindow
{
  [Binding]
  public class UpdateQantityInAuditTrailAfterAnnotationChanges

  {
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private WaitHelper _waitHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private string _scenarioRegionIndustry;
    private CommonHelper _commonHelper;
    private LinkAndUnlinkHelper _linkUnlinkHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private RectangleCoords xyRecCoords = new(407, 400, 507, 400);

    public UpdateQantityInAuditTrailAfterAnnotationChanges(AssertHelper assertHelper, GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper, CanvasContextMenuHelper canvasContextMenuHelper, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage, CommonHelper commonHelper, LinkAndUnlinkHelper linkUnlinkHelper, CanvasAnnotationHelper canvasAnnotationHelper, WaitHelper waitHelper, GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeOffHelper graphicalTakeOffHelper, GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage)
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _linkUnlinkHelper = linkUnlinkHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [When(@"the estimator moves a point to a new location")]
    public void WhenTheEstimatorMovesAPointToANewLocation()
    {
      SelectAndMovePoint();
    }

    private void SelectAndMovePoint()
    {
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator deletes a point")]
    public void WhenTheEstimatorDeletesAPoint()
    {
      SelectAndDeletePoint();
    }

    private void SelectAndDeletePoint()
    {
      PointCoords deletePointCoords = new(407, 400);
      PointCoords[] selectPointCoords = { new(407, 400) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deletePointCoords);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator excludes a point")]
    public void WhenTheEstimatorExcludesAPoint()
    {
      PointCoords[] selectPointCoords = { new(407, 400) };

      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.True(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator includes a point")]
    public void WhenTheEstimatorIncludesAPoint()
    {
      PointCoords[] selectPointCoords = { new(407, 400) };

      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator includes a segment")]
    public void WhenTheEstimatorIncludesASegment()
    {
      PointCoords[] selectPointCoords = { new(307, 300) };

      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator excludes a segment")]
    public void WhenTheEstimatorExcludesASegment()
    {
      PointCoords[] selectPointCoords = { new(307, 300) };

      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.True(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _waitHelper.PowerNap("medium");
    }

    [When(@"the estimator Adds Point in a the length annotation")]
    public void WhenTheEstimatorAddsPointInATheLengthAnnotation()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(307, 300, "addPoint");
    }

    [When(@"the estimator adds a point to a the length annotation")]
    public void WhenTheEstimatorAddsAPointToATheLengthAnnotation()
    {
      PointCoords[] xyPointCoords = { new(607, 400) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(407, 400, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
    }

    [Then(@"the updated details for the length based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheLengthBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[48], 0, false);
    }

    [Then(@"the updated details for the exclude point count based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheExcludePointCountBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[52], 0, false);
    }

    [Then(@"the updated details for the include point count based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheIncludePointCountBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[53], 0, false);
    }

    [Then(@"the updated details for the length with add point are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheLengthWithAddPointAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[51], 0, false);
    }

    [Then(@"the updated details for the exclude segment length based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheExcludeSegmentLengthBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[54], 0, false);
    }

    [Then(@"the updated details for the include segment length based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheIncludeSegmentLengthBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[55], 0, false);
    }

    [Then(@"the updated details for the count based Trade Service item are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheCountBasedTradeServiceItemAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[49], 0, false);
    }

    [Then(@"the updated details for the length increased by add to run are displayed in audit trail")]
    public void ThenTheUpdatedDetailsForTheLengthIncreasedByAddToRunAreDisplayedInAuditTrail()
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, contentData[50], 0, false);
    }
  }
}
