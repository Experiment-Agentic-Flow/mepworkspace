using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public sealed class LinkAndUnlinkAnnotationSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private ContentSearchPage _contentSearchPage;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private int index = 1;
    private int lineItemRowindex = 0;
    private ToastMessage greenToastMessage_linkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"))[0];
    private ToastMessage greenToastMessage_unlinkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"))[1];

    public LinkAndUnlinkAnnotationSteps(
      AuditTrailPage auditTrailPage,
      ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      WaitHelper waitHelper, LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage
      )
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _contentSearchPage = contentSearchPage;
      _linkAndUnlinkAnnotationPage = linkAndUnlinkAnnotationPage;
      _projectHelper = projectHelper;
      _spinner = spinners;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator link the annotation")]
    public void WhenTheEstimatorLinkTheAnnotationToTheCountOnlyAssembly()
    {
      CommonStepsToLinkAnnotation();
    }

    [Then(@"the count based item is linked to the annotation")]
    public void ThenTheCountBasedItemIsLinkedToTheAnnotation()
    {
      CommonStepsToVerifyALinkedItem(_countBasedAssembly.MeasureType);
    }

    [Then(@"the length based item is linked to the annotation")]
    public void ThenTheLengthBasedItemIsLinkedToTheAnnotation()
    {
      CommonStepsToVerifyALinkedItem(_lengthBasedAssembly.MeasureType);
    }

    [When(@"the estimator unlink the annotation")]
    public void WhenTheEstimatorUnlinkTheAnnotation()
    {
      CommonStepsToUnlinkAnnotation();
    }

    [Then(@"the item is unlinked to the annotation")]
    public void ThenTheItemIsUnlinkedToTheAnnotation()
    {
      CommonStepsToVerifyAnUnlinkedItem();
    }

    #region Private Methods

    private void CommonStepsToLinkAnnotation()
    {
      int[] xyCoords = { 500, 373, 600, 250 };

      _auditTrailPage.ClickOnLineItem(0);

      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();

      _waitHelper.PowerNap("large");

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);

      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.IsLinkButtonEnabled();

      _linkAndUnlinkAnnotationPage.ClickLinkButton();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToVerifyALinkedItem(string measureType)
    {
      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_linkedItem.Message);

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      SelectMeasureType(measureType);

      _projectHelper.DeleteAllProjects();
    }

    private void CommonStepsToUnlinkAnnotation()
    {
      _spinner.WaitForBigBlueSpinnerToBeVisible();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _contentSearchPage.ClickAuditTrailLink();

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _waitHelper.PowerNap("large");

      _auditTrailPage.ClickOnLineItem(0);

      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();

      _linkAndUnlinkAnnotationPage.ClickUnlinkAnnotation();
    }

    private void CommonStepsToVerifyAnUnlinkedItem()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_unlinkedItem.Message);

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsNotPresent();

      _linkAndUnlinkAnnotationPage.VerifyRedUnlinkedBadgIsPresent();

      string[] annotationCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalCount(index).Split(" of ");

      foreach (string annotationCount in annotationCountList)

        Assert.Equal(_auditTrailPage.ReturnTextForCount(lineItemRowindex).Trim('0', '.'), annotationCount);

      _projectHelper.DeleteAllProjects();
    }

    private void MethodForCheckingCountInAuditAndAnnotationDetails()
    {
      string[] annotationCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalCount(index).Split(" of ");

      foreach (string annotationCount in annotationCountList)

        Assert.Equal(_auditTrailPage.ReturnTextForCount(lineItemRowindex).Trim('0', '.'), annotationCount);
    }

    private void MethodForCheckingLengthInAuditAndAnnotationDetails()
    {
      Assert.Equal(_auditTrailPage.ReturnTextForLength(lineItemRowindex), _linkAndUnlinkAnnotationPage.ReturnTextFromTotalCount(3).Split(" ft")[0]);
    }

    private void SelectMeasureType(string measureType)
    {
      switch (measureType)
      {
        case "count based":

          MethodForCheckingCountInAuditAndAnnotationDetails();

          break;

        case "length based":

          MethodForCheckingLengthInAuditAndAnnotationDetails();

          break;

        case "length and count based":

          // Method will be generated once lnc implementation ticket is done

          break;

        default:

          break;
      }
    }

    #endregion Private Methods
  }
}
