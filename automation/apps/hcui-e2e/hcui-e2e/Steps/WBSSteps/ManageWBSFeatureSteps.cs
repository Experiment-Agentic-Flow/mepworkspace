using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.WBS;
using MEP.automation.project.Helper;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.WBSSteps
{
  [Binding]
  public class ManageWBSFeatureSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CustomItemPage _customItemPage;
    private WBSHelper _wbsHelper;
    private ProjectHelper _projectHelper;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
    public string AddTag = "Tag" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string DeleteTag = "Tag" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public ManageWBSFeatureSteps(AuditTrailPage auditTrailPage,CustomItemPage customItemPage, WBSHelper wbsHelper, ProjectHelper projectHelper, WBSComboAndSliderPage wbsComboAndSliderPage)
    {
      _auditTrailPage = auditTrailPage;
      _customItemPage = customItemPage;
      _customItemPage = customItemPage;
      _wbsHelper = wbsHelper;
      _projectHelper = projectHelper;
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
    }
    [Given(@"the estimator navigates to custom items and opens create item slider")]
    public void GivenTheEstimatorNavigatesToCustomItemsAndOpensCreateItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }
    [When(@"the estimator add a new tag in manage wbs slider")]
    public void WhenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.addWBSTag(AddTag);
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
    }

    [Then(@"Tag should be added for the category in WBS selector combo")]
    public void ThenTagShouldBeAddedForTheCategoryInWBSSelectorCombo()
    {
      bool isTagDisplayed = _wbsComboAndSliderPage.IsWBSTagDisplayedInCombo(AddTag);
      Assert.True(isTagDisplayed);
    }

    [Then(@"Tag should be added for the category in manage WBS slider")]
    public void ThenTagShouldBeAddedForTheCategoryInManageWBSSlider()
    {
      bool isTagDisplayed = _wbsComboAndSliderPage.IsWBSTagDisplayedInManageWBSSlider(AddTag);
      Assert.True(isTagDisplayed);
      _wbsHelper.deleteWBSTag(AddTag);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator add a new tag in manage wbs slider")]
    public void GivenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.addWBSTag(DeleteTag);
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
    }

    [When(@"the estimator delete a tag in manage wbs slider")]
    public void WhenTheEstimatorDeleteATagInManageWbsSlider()
    {
      _wbsHelper.deleteWBSTag(DeleteTag);
    }

    [Then(@"Tag should be deleted from the WBS selector combo")]
    public void ThenTagShouldBeDeletedFromTheWBSSelectorCombo()
    {
      bool isTagDisplayed = _wbsComboAndSliderPage.IsWBSTagDisplayedInCombo(DeleteTag);
      Assert.False(isTagDisplayed);
    }

    [Then(@"Tag should be deleted from manage WBS panel")]
    public void ThenTagShouldBeDeletedFromManageWBSPanel()
    {
      bool isTagDisplayed = _wbsComboAndSliderPage.IsWBSTagDisplayedInManageWBSSlider(DeleteTag);

      Assert.False(isTagDisplayed);
      _projectHelper.DeleteAllProjects();
    }
  }
}
