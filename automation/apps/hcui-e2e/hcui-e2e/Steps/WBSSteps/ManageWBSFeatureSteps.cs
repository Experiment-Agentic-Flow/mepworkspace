using hcui_e2e.Helpers;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core.Configuration;
using MEP.automation.project.Helper;
using System;
using System.Collections.Generic;
using System.Security.Policy;
using System.Text;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.WBSSteps
{
  [Binding]
  public class ManageWBSFeatureSteps
  {
    private ScenarioContext _scenarioContext;
    private AuditTrailPage _auditTrailPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemPage _customItemPage;
    private WBSHelper _wbsHelper;
    private ProjectHelper _projectHelper;
    private ManageWBSSliderPage _manageWBSSliderPage;
    public string AddTag = "Tag" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string DeleteTag = "Tag" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public ManageWBSFeatureSteps(ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, CustomItemPage customItemPage, WBSHelper wbsHelper, ProjectHelper projectHelper, ManageWBSSliderPage manageWBSSliderPage)
    {
      _scenarioContext = scenarioContext;
      _auditTrailPage = auditTrailPage;
      _customItemPage = customItemPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _wbsHelper = wbsHelper;
      _projectHelper = projectHelper;
      _manageWBSSliderPage = manageWBSSliderPage;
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
    }

    [Then(@"Tag should be added for the category in WBS selector combo")]
    public void ThenTagShouldBeAddedForTheCategoryInWBSSelectorCombo()
    {
      _createAndTakeoffItemSliderPage.WaitForWBSComboToBeVisible();
      bool isTagDisplayed = _createAndTakeoffItemSliderPage.IsWBSTagDisplayedInCombo(AddTag);
      Assert.True(isTagDisplayed);
    }

    [Then(@"Tag should be added for the category in manage WBS slider")]
    public void ThenTagShouldBeAddedForTheCategoryInManageWBSSlider()
    {
      bool isTagDisplayed = _manageWBSSliderPage.IsWBSTagDisplayed(AddTag);
      Assert.True(isTagDisplayed);
      _wbsHelper.deleteWBSTag(AddTag);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator add a new tag in manage wbs slider")]
    public void GivenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.addWBSTag(DeleteTag);
      _createAndTakeoffItemSliderPage.WaitForWBSComboToBeVisible();
    }

    [When(@"the estimator delete a tag in manage wbs slider")]
    public void WhenTheEstimatorDeleteATagInManageWbsSlider()
    {
      _wbsHelper.deleteWBSTag(DeleteTag);
    }

    [Then(@"Tag should be deleted from the WBS selector combo")]
    public void ThenTagShouldBeDeletedFromTheWBSSelectorCombo()
    {
      bool isTagDisplayed = _createAndTakeoffItemSliderPage.IsWBSTagDisplayedInCombo(DeleteTag);
      Assert.False(isTagDisplayed);
    }

    [Then(@"Tag should be deleted from manage WBS panel")]
    public void ThenTagShouldBeDeletedFromManageWBSPanel()
    {
      bool isTagDisplayed = _manageWBSSliderPage.IsWBSTagDisplayed(DeleteTag);
      Assert.False(isTagDisplayed);
      _projectHelper.DeleteAllProjects();
    }
  }
}
