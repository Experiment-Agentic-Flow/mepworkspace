using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using Microsoft.Identity.Client;
using Newtonsoft.Json;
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
    private int index = 1;
    private int lineItemRowindex = 0;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private ToastMessage greenToastMessage = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"))[0];
    private WaitHelper _waitHelper;

    public LinkAndUnlinkAnnotationSteps(
      AuditTrailPage auditTrailPage,
      ProjectHelper projectHelper,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      WaitHelper waitHelper, LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage
      )
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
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

    [Then(@"the item is linked to the annotation")]
    public void ThenTheCountOnlyAssemblyIsLinkedToTheAnnotation()
    {
      CommonStepsToVerifyALinkedItem();
    }

    #region Private Method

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

    private void CommonStepsToVerifyALinkedItem()
    {
      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      _auditTrailPage.VerifyGreenToastMessage(greenToastMessage.Message);

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      _waitHelper.PowerNap("large");

      string[] annotationCountList = _linkAndUnlinkAnnotationPage.ReturnTextFromTotalCount(index).Split(" of ");

      foreach (string annotationCount in annotationCountList)

        Assert.Equal(_auditTrailPage.ReturnTextForCount(lineItemRowindex).Trim('0', '.'), annotationCount);

      _projectHelper.DeleteAllProjects();
    }

    #endregion Private Method
  }
}
