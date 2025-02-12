using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;

namespace hcui_e2e.Helpers.GraphicalTakeOffHelper
{
  public class WorkspaceHelper
  {
    private AssertHelper.AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private WaitHelper _waitHelper;

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public WorkspaceHelper(
      AssertHelper.AssertHelper assertHelper,
      AuditTrailPage auditTrailPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeOffHelper graphicalTakeOffHelper,
      WaitHelper waitHelper
    )

    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _waitHelper = waitHelper;
    }

    public void ChangeWorkspaceScale(PointCoords[] selectWSCoords, PointCoords[] deSelectWSCoords)
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel("Imperial (feet, inches)");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectWSCoords);
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[15].Message);
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
    }

    public void DeleteWorkspace(PointCoords deleteCoords, PointCoords[] selectCoords)
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.DeleteAnnotationWithDelete(deleteCoords);
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[15].Message);
    }

    public void ResizeOrMoveWorkspace(RectangleCoords xyRecCoords, PointCoords[] selectWSCoords)
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _auditTrailPage.VerifyGreenToastMessage(toastMessageDataList[15].Message);
    }

    public void VerifyAuditTrail(string _scenarioRegionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex, bool notNeededInSplit = true)
    {
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
      _graphicalTakeOffHelper.CombineWindows();
      _assertHelper.AuditTrailGridContainsExpectedItem(_scenarioRegionIndustry, estimateLineItemData, lineItemRowindex, notNeededInSplit);
    }
  }
}
