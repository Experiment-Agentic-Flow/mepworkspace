using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.WBS;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.WBSSteps
{
  [Binding]
  public class ManageWBSFeatureSteps
  {
    private static List<EstimateLineItemData> wbsData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/WBSData.json"));
    private AuditTrailPage _auditTrailPage;
    private CustomItemPage _customItemPage;
    private ProjectHelper _projectHelper;
    private WBSComboAndSliderPage _wbsComboAndSliderPage;
    private WBSHelper _wbsHelper;
    private string _wbsTag = wbsData[0].WorkBreakdown + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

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

    [Given(@"the estimator creates a new tag, (.*), if it does not exists, in manage wbs slider")]
    public void GivenTheEstimatorAddANewTagInManageWbsSlider(string wbsTag)
    {
      _wbsHelper.SetWBSTag(wbsTag);
    }

    [Given(@"the estimator choose to create a Custom Item")]
    public void GivenTheEstimatorNavigatesToCustomItemsAndOpensCreateItemSlider()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemPage.ClickCreateButton();
    }

    [Then(@"Tag should be added for the category in manage WBS slider")]
    public void ThenTagShouldBeAddedForTheCategoryInManageWBSSlider()
    {
      Assert.True(_wbsHelper.IsWBSTagDisplayedInManageWBSSlider(_wbsTag));
      _wbsComboAndSliderPage.WaitForWbsDropDownListToBeVisible();
      _wbsComboAndSliderPage.ClickWbsDropDownList();
      _wbsComboAndSliderPage.ClickManageWbsButton();
      _wbsHelper.DeleteAllWBSTagsFromSlider();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"Tag should be added for the category in WBS selector combo")]
    public void ThenTagShouldBeAddedForTheCategoryInWBSSelectorCombo()
    {
      Assert.True(_wbsHelper.IsWBSTagDisplayedInCombo(_wbsTag));
    }

    [Then(@"All the Tags should be deleted from the WBS selector combo")]
    public void ThenTagShouldBeDeletedFromTheWBSSelectorCombo()
    {
      Assert.True(_wbsHelper.IsNoWBSTagDisplayedInCombo());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator adds a new WBS tag")]
    public void WhenTheEstimatorAddANewTagInManageWbsSlider()
    {
      _wbsHelper.AddWBSTag(_wbsTag);
    }

    [When(@"the estimator deletes all the WBS tags")]
    public void WhenTheEstimatorDeleteATagInManageWbsSlider()
    {
      _wbsHelper.DeleteAllWBSTags();
    }
  }
}
