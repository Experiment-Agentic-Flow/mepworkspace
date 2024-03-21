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

    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\ContentSearch.json"))[4];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\ContentSearch.json"))[7];
    private int lineItemRowindex = 0;
    private ToastMessage greenToastMessage_linkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData\ToastMessage.json"))[0];
    private ToastMessage greenToastMessage_unlinkedItem = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData\ToastMessage.json"))[1];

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

    [Then(@"the length and count based item is linked to the annotation")]
    public void ThenTheLengthAndCountBasedItemIsLinkedToTheAnnotation()
    {
      CommonStepsToVerifyALinkedItem(_lengthAndCountBasedAssembly.MeasureType);
    }

    [When(@"the estimator unlink the annotation")]
    public void WhenTheEstimatorUnlinkTheAnnotation()
    {
      CommonStepsToUnlinkAnnotation();
    }

    [Then(@"the count based item is unlinked from the annotation")]
    public void ThenTheCountBasedItemIsUnlinkedFromTheAnnotation()
    {
      CommonStepsToVerifyAnUnlinkedItem(_countBasedAssembly.MeasureType);
    }

    [Then(@"the length based item is unlinked from the annotation")]
    public void ThenTheLengthBasedItemIsUnlinkedFromTheAnnotation()
    {
      CommonStepsToVerifyAnUnlinkedItem(_lengthBasedAssembly.MeasureType);
    }

    [Then(@"the length and count based item is unlinked from the annotation")]
    public void ThenTheLengthAndCountBasedItemIsUnlinkedFromTheAnnotation()
    {
      CommonStepsToVerifyAnUnlinkedItem(_lengthAndCountBasedAssembly.MeasureType);
    }

    #region Private Methods

    private void CommonStepsToLinkAnnotation()
    {
      int[] xyCoords = { 500, 373, 600, 250 };

      _auditTrailPage.ClickOnLineItem(0);

      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();

      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();

      _waitHelper.PowerNap("large");

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);

      _waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.IsLinkButtonEnabled();

      _linkAndUnlinkAnnotationPage.ClickLinkButton();

      _spinner.WaitForBigBlueSpinnerToBeVisible();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToVerifyALinkedItem(string measureType)
    {
      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_linkedItem.Message);

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      VerifyDataInAnnotationDetailsPanel(measureType);

      _projectHelper.DeleteAllProjects();
    }

    private void CommonStepsToUnlinkAnnotation()
    {
      _spinner.WaitForBigBlueSpinnerToBeVisible();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _contentSearchPage.ClickAuditTrailLink();

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _spinner.WaitForWhiteBlueSpinnerToBeVisible();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _auditTrailPage.ClickOnLineItem(0);

      _linkAndUnlinkAnnotationPage.IsUnlinkAnnotationEnabled();

      _linkAndUnlinkAnnotationPage.ClickUnlinkAnnotation();
    }

    private void CommonStepsToVerifyAnUnlinkedItem(string measureType)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage_unlinkedItem.Message);

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsNotPresent();

      _linkAndUnlinkAnnotationPage.VerifyRedUnlinkedBadgIsPresent();

      VerifyDataInAnnotationDetailsPanel(measureType);

      _projectHelper.DeleteAllProjects();
    }

    private void VerifyCountDataInAnnotationDetailsPanel()
    {
      string[] annotationCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(1).Split(" of ");

      foreach (string annotationCount in annotationCountList)

        Assert.Equal(_auditTrailPage.ReturnTextForCount(lineItemRowindex).Trim('0', '.'), annotationCount);
    }

    private void VerifyLengthDataInAnnotationDetailsPanel()
    {
      string[] TotalCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(1).Split(" of ");

      foreach (string count in TotalCountList)

        Assert.Equal("2", count);

      string[] TotalSegmentList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(2).Split(" of ");

      foreach (string segments in TotalSegmentList)

        Assert.Equal("1", segments);

      Assert.Equal(_auditTrailPage.ReturnTextForLength(lineItemRowindex), _linkAndUnlinkAnnotationPage.ReturnTextFromTotalValue(3).Split(" ft")[0]);
    }

    private void VerifyDataInAnnotationDetailsPanel(string measureType)
    {
      switch (measureType)
      {
        case "Count Based":

          VerifyCountDataInAnnotationDetailsPanel();

          break;

        case "Length Based":

        case "":

          VerifyLengthDataInAnnotationDetailsPanel();

          break;

        default:

          break;
      }
    }

    #endregion Private Methods
  }
}
