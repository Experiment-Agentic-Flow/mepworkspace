using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Xunit;

namespace hcui_e2e.Helpers.GraphicalTakeOffHelper
{
  public class LinkAndUnlinkHelper
  {
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    private ToastMessage greenToastMessage_linkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"))[0];
    private ToastMessage greenToastMessage_unlinkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"))[1];
    private int lineItemRowindex = 0;
    private RectangleCoords xyRecCoords = new(185, 157, 433, 437);

    public LinkAndUnlinkHelper(AuditTrailPage auditTrailPage, CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage, CommonHelper commonHelper,
      ContentSearchPage contentSearchPage, GraphicalTakeOffHelper graphicalTakeOffHelper,
      GraphicalTakeOffPage graphicalTakeOffPage, LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage,
      ProjectHelper projectHelper, Spinners spinner, WaitHelper waitHelper)
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _linkAndUnlinkAnnotationPage = linkAndUnlinkAnnotationPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void CommonStepsToCancelLinkAnnotation(bool navigateToPrimaryDrawingWindow = false)
    {
      _auditTrailPage.ClickOnLineItem(0);

      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();
      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();
      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (navigateToPrimaryDrawingWindow) _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.IsCancelLinkAnnotationButtonEnabled();
      _linkAndUnlinkAnnotationPage.ClickCancelLinkAnnotationButton();
      _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
    }

    public void CommonStepsToLinkAnnotation(bool navigateToPrimaryDrawingWindow = false, bool necessaryOnlyGraphical = false)
    {
      if (necessaryOnlyGraphical)
        _auditTrailPage.ClickAuditTrailLink();
      _auditTrailPage.ClickOnLineItem(0);
      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();
      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();
      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (navigateToPrimaryDrawingWindow) _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.IsLinkButtonEnabled();
      _linkAndUnlinkAnnotationPage.ClickLinkButton();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToUnlinkAnnotation(string windowName)
    {
      // Determine if we're in split window mode based on the window name parameter
      bool inSplitWindow = !string.IsNullOrEmpty(windowName) && windowName.ToLower() == "split-window-takeoff";

      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      // Only navigate to audit trail if not in split window mode
      if (!inSplitWindow)
      {
        _auditTrailPage.ClickAuditTrailLink();
      }

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _spinner.WaitForWhiteBlueSpinnerToBeVisible();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _auditTrailPage.ClickOnLineItem(0);

      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();

      _linkAndUnlinkAnnotationPage.ClickUnlinkAnnotation();

      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToVerifyALinkedItem(string measureType, bool checkInSplit = false, bool navigateToPrimaryApplicationWindow = false, bool doneSplit = false)
    {
      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_linkedItem.Message);

      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      VerifyDataInAnnotationDetailsPanel(measureType, checkInSplit);

      if (navigateToPrimaryApplicationWindow) _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      if (doneSplit) _graphicalTakeOffPage.ClickCombineWindowsButton();

      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsToVerifyAnUnlinkedItem(string measureType, bool checkInSplit = false, bool navigateToPrimaryDrawingWindow = false, bool doneSplit = false)
    {
      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_unlinkedItem.Message);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsNotPresent();

      if (navigateToPrimaryDrawingWindow)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
        _waitHelper.PowerNap("large");
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");

      VerifyDataInAnnotationDetailsPanel(measureType, checkInSplit);

      _linkAndUnlinkAnnotationPage.VerifyRedUnlinkedBadgIsPresent();

      if (doneSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
        _graphicalTakeOffPage.ClickCombineWindowsButton();
      }
      _projectHelper.DeleteAllProjects();
    }

    public void CommonStepsToVerifyCancelLinking(bool navigateToPrimaryDrawingWindow = false, bool doneSplit = false)
    {
      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsNotPresent();

      if (navigateToPrimaryDrawingWindow)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
        _waitHelper.PowerNap("large");
      }
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.VerifyRedUnlinkedBadgIsPresent();

      if (doneSplit)
      {
        _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
        _graphicalTakeOffPage.ClickCombineWindowsButton();
      }
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyCountDataInAnnotationDetailsPanel(bool checkInSplit)
    {
      string[] annotationCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(1).Split(" of ");

      foreach (string annotationCount in annotationCountList)
        if (checkInSplit)
        {
          _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
          var countFromAuditTrailGrid = _auditTrailPage.ReturnTextForCount(lineItemRowindex);
          _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
          Assert.Equal(countFromAuditTrailGrid.Trim('0', '.'), annotationCount);
        }
        else
        {
          _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
          _auditTrailPage.WaitForItemDescriptionToBeVisible();
          _auditTrailPage.WaitForCountFieldToBeVisible();
          _auditTrailPage.IsLengthFieldEnabled();
          _auditTrailPage.IsCountFieldEnabled();

          Assert.Equal(_auditTrailPage.ReturnTextForCount(lineItemRowindex).Trim('0', '.'), annotationCount);
        }
    }

    public void VerifyLengthDataInAnnotationDetailsPanel(bool checkInSplit)
    {
      string[] TotalCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(1).Split(" of ");

      foreach (string count in TotalCountList)

        Assert.Equal("2", count);

      string[] TotalSegmentList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(2).Split(" of ");

      foreach (string segments in TotalSegmentList)
        if (checkInSplit)
        {
          _graphicalTakeOffHelper.NavigateToPrimaryApplicationWindow();
          var lengthFromAuditTrailGrid = _auditTrailPage.ReturnTextForLength(lineItemRowindex);
          _graphicalTakeOffHelper.NavigateToPrimaryDrawingWindow();
          Assert.Equal("1", segments);
          Assert.Equal(lengthFromAuditTrailGrid, _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(3).Split(" ft")[0]);
        }
        else
        {
          _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
          _auditTrailPage.WaitForItemDescriptionToBeVisible();
          _auditTrailPage.WaitForLengthFieldToBeVisible();
          _auditTrailPage.IsCountFieldEnabled();
          _auditTrailPage.IsLengthFieldEnabled();

          Assert.Equal(_auditTrailPage.ReturnTextForLength(lineItemRowindex), _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(3).Split(" ft")[0]);
        }
    }

    public void VerifyDataInAnnotationDetailsPanel(string measureType, bool checkInSplit)
    {
      switch (measureType)
      {
        case "Count Based":

          VerifyCountDataInAnnotationDetailsPanel(checkInSplit);

          break;

        case "Length Based":

        case "":

          VerifyLengthDataInAnnotationDetailsPanel(checkInSplit);

          break;

        default:

          break;
      }
    }
  }
}
