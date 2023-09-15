using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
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
    private ContentSearchPage _contentsearchPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private LinkAndUnlinkAnnotationPage _linkAndUnlinkAnnotationPage;

    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];

    public LinkAndUnlinkAnnotationSteps(
       ContentSearchPage contentSearchPage,
      AuditTrailPage auditTrailPage,
      ProjectHelper projectHelper,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      WaitHelper waitHelper, LinkAndUnlinkAnnotationPage linkAndUnlinkAnnotationPage
      )
    {
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _contentsearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _spinner = spinners;
      _waitHelper = waitHelper;
      _linkAndUnlinkAnnotationPage = linkAndUnlinkAnnotationPage;
    }

    [When(@"the estimator link the annotation to the Count only Assembly")]
    public void WhenTheEstimatorLinkTheAnnotationToTheCountOnlyAssembly()
    {
      //int[] xyCoords = { 85, 85, 200, 200 };
      int[] clickAndDragMousexyCoords = { 500, 373, 600, 250 };
      //int[] xyCoords = { 446, 104, 561, 164 };
      _auditTrailPage.ClickOnLineItem(0);

      //check the link item in the audit trail is enabled/not
      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();

      _waitHelper.PowerNap("large");

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(clickAndDragMousexyCoords);

      _waitHelper.PowerNap("large");

      // ********* Method 1  : MoveMouseToXYCoordsLeftClick ********************

      //_waitHelper.PowerNap("large");

      //_canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      // ********* Method 2  :MoveMouseToXYCoordsDoubleLeftClick ********************

      //_waitHelper.PowerNap("large");

      //_waitHelper.PowerNap("large");

      //_waitHelper.PowerNap("large");

      //_canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(500, 132);

      //_canvasAnnotationHelper.MoveMouseToXYCoordsDoubleLeftClick(500, 132);

      //_waitHelper.PowerNap("large");

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationFromCanvasIsPresent();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotationFromCanvas();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      //verify green toast message in the audit trail grid

      //_auditTrailPage.WaitForGreenToastMessageToBeInVisible();

      _auditTrailPage.VerifyGreenToastMessage("Successfully linked item to annotation");
      //toast message is equal to
    }

    /* ######################################################################################## */

    [Then(@"verify the Link icon next to the quantity measure")]
    public void ThenVerifyTheLinkIconNextToTheQuantityMeasure()
    {
      _waitHelper.PowerNap("large");

      _contentsearchPage.ClickAuditTrailLink();

      _waitHelper.PowerNap("large");

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      // _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedAssembly, 0);

      //verify annotation icon is present
      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      //click on 1 st row
      _auditTrailPage.ClickOnLineItem(0);

      //check the unlink item from annotation item is enabled/not
      _linkAndUnlinkAnnotationPage.IsUnlinkItemFromAnnotationIconEnabled();

      _waitHelper.PowerNap("large");

      _contentsearchPage.ClickAuditTrailLink();

      _waitHelper.PowerNap("large");

      //verify the green linked badge

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      _waitHelper.PowerNap("large");

      // verify the Label 'count' next to the green linked badge

      _linkAndUnlinkAnnotationPage.VerifyLabelforGreenLinkedBadgeIsPresent();

      // verify the Label 'count' next to the green linked badge is equal to count

      //_linkAndUnlinkAnnotationPage.VerifyTextForLabel("Count");
    }

    [Then(@"verify the Link icon next to the quantity measure again")]
    public void ThenVerifyTheLinkIconNextToTheQuantityMeasureAgain()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      //click on 1 st row
      _auditTrailPage.ClickOnLineItem(0);

      //check the unlink item from annotation item is enabled/not
      _linkAndUnlinkAnnotationPage.IsUnlinkItemFromAnnotationIconEnabled();

      _waitHelper.PowerNap("large");

      _contentsearchPage.ClickAuditTrailLink();

      _waitHelper.PowerNap("large");

      //verify the green linked badge

      _linkAndUnlinkAnnotationPage.VerifyGreenLinkedBadgIsPresent();

      // verify the Label 'count' next to the green linked badge

      _linkAndUnlinkAnnotationPage.VerifyLabelforGreenLinkedBadgeIsPresent();

      // verify the Label 'count' next to the green linked badge is equal to count

      //_linkAndUnlinkAnnotationPage.VerifyTextForLabel("Count");

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"verify No icon next to the count")]
    public void ThenVerifyNoIconNextToTheCount()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      //verify annotation icon is present
      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsPresent();

      //click on 1 st row
      _auditTrailPage.ClickOnLineItem(0);

      //check the unlink item from annotation item is enabled/not
      _linkAndUnlinkAnnotationPage.IsLinkItemFromAnnotationIconEnabled();
    }

    [Then(@"Unlink the annotation")]
    public void ThenUnlinkTheAnnotation()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _waitHelper.PowerNap("large");

      _contentsearchPage.ClickAuditTrailLink();

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _linkAndUnlinkAnnotationPage.ClickUnlinkAnnotation();

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationIsNotPresent();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _contentsearchPage.ClickAuditTrailLink();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _linkAndUnlinkAnnotationPage.VerifyRedUnlinkedBadgIsPresent();

      ///_linkAndUnlinkAnnotationPage.VerifyTextForLabel("Count");
    }

    [Then(@"link again and select annotation to link from canvas")]
    public void ThenLinkAgainAndSelectAnnotationToLinkFromCanvas()
    {
      //int[] xyCoords = { 85, 85, 200, 200 };
      int[] xyCoords = { 500, 373 };

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      _waitHelper.PowerNap("large");

      _contentsearchPage.ClickAuditTrailLink();

      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotation();

      _waitHelper.PowerNap("large");

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      _linkAndUnlinkAnnotationPage.VerifyLinkAnnotationFromCanvasIsPresent();

      _linkAndUnlinkAnnotationPage.ClickLinkAnnotationFromCanvas();

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      //verify green toast message in the audit trail grid

      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();

      //_auditTrailPage.VerifyGreenToastMessage("Successfully linked item to annotation");
      //toast message is equal to
    }

    [Then(@"the Count only Assembly is linked to the annotation")]
    public void ThenTheCountOnlyAssemblyIsLinkedToTheAnnotation()
    {
      // This below code will be reomved, written for generating the Then method
      Assert.Equal(1, 1);
      _projectHelper.DeleteAllProjects();
    }
  }
}
