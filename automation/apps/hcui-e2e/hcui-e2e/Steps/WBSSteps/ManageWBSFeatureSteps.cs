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
    private ProjectHelper _projectHelper;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
    private WBSHelper _wbsHelper;

    private string _tag = "Tag" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");

    public ManageWBSFeatureSteps(AuditTrailPage auditTrailPage, CustomItemPage customItemPage, ProjectHelper projectHelper, 
       WBSComboAndSliderPage wbsComboAndSliderPage, WBSHelper wbsHelper)
    {
      _auditTrailPage = auditTrailPage;
      _customItemPage = customItemPage;
      _customItemPage = customItemPage;
      _projectHelper = projectHelper;
      _wbsComboAndSliderPage = wbsComboAndSliderPage;
      _wbsHelper = wbsHelper;      
    }

    [Given(@"the estimator navigates to custom items and opens create item slider")]
    public void GivenTheEstimatorNavigatesToCustomItemsAndOpensCreateItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }

    [When(@"the estimator navigates to custom items and opens create item slider")]
    public void WhenTheEstimatorNavigatesToCustomItemsAndOpensCreateItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }

    [When(@"the estimator creates a new tag, (.*), if it does not exists, in manage wbs slider")]
    public void WhenTheEstimatorAddANewTagInManageWbsSlider(string wbsTag)
    {
      if (!_wbsComboAndSliderPage.IsWBSTagDisplayedInCombo(wbsTag)) {
        _wbsHelper.addWBSTag(wbsTag);
      }
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
    }

    [When(@"the estimator add a new tag in manage wbs slider")]
    public void WhenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.addWBSTag(_tag);
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
    }

    [Then(@"Tag should be added for the category in WBS selector combo")]
    public void ThenTagShouldBeAddedForTheCategoryInWBSSelectorCombo()
    {
      Assert.True(_wbsComboAndSliderPage.IsWBSTagDisplayedInCombo(_tag));
    }

    [Then(@"Tag should be added for the category in manage WBS slider")]
    public void ThenTagShouldBeAddedForTheCategoryInManageWBSSlider()
    {
      Assert.True(_wbsComboAndSliderPage.IsWBSTagDisplayedInManageWBSSlider(_tag));
      _wbsHelper.deleteAllWBSTags();
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator add a new tag in manage wbs slider")]
    public void GivenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.addWBSTag(_tag);
      _wbsComboAndSliderPage.WaitForWBSComboToBeVisible();
    }

    [When(@"the estimator delete a tag in manage wbs slider")]
    public void WhenTheEstimatorDeleteATagInManageWbsSlider()
    {
      _wbsHelper.deleteWBSTag(_tag);
    }

    [Then(@"Tag should be deleted from the WBS selector combo")]
    public void ThenTagShouldBeDeletedFromTheWBSSelectorCombo()
    {
      Assert.False(_wbsComboAndSliderPage.IsWBSTagDisplayedInCombo(_tag));
    }

    [Then(@"Tag should be deleted from manage WBS panel")]
    public void ThenTagShouldBeDeletedFromManageWBSPanel()
    {
      Assert.False(_wbsComboAndSliderPage.IsWBSTagDisplayedInManageWBSSlider(_tag));
      _projectHelper.DeleteAllProjects();
    }
  }
}
