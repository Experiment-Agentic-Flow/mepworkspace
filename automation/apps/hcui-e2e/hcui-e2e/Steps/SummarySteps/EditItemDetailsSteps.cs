using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.Summary;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemDetailsSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private CommonHelper _commonHelper;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private SummaryHelper _summaryHelper;
    private WaitHelper _waitHelper;

    private SummaryGridData _summaryItemDetailsforEditNetPrice = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryEditItemDetails.json"))[0];
    private SummaryGridData _summaryItemDetailsforEditDiscountMultiplier = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryEditItemDetails.json"))[1];
    private SummaryGridData _summaryItemDetailsforEditLabor = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryEditItemDetails.json"))[2];
    
    private string _scenarioRegionIndustry;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public EditItemDetailsSteps(AssertHelper assertHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CommonHelper commonHelper, CustomItemHelper customItemHelper,
      NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, ScenarioContext scenarioContext, SummaryHelper summaryHelper,
      SummaryPage summaryPage, WaitHelper waitHelper)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _commonHelper = commonHelper;
      _customItemHelper = customItemHelper;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;           
      _waitHelper = waitHelper;

      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }


    [Given(@"the estimator navigate to summary page after takeoff a count based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorNavigatetoSummaryPageAfterTakeoffACountBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen();
      _navigationMenuPage.ClickSummaryLink();

    }

    [When(@"the estimator edits net price for the content search item")]
    public void WhenTheEstimatorEditsNetPriceForTheContentSearchItem()
    {
      _summaryHelper.UpdateNetPrice(_summaryItemDetailsforEditNetPrice.UpdatedNetPrice, 16, false);
    }

    [When(@"the estimator edits discount multiplier for the content search item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheContentSearchItem()
    {
      _summaryHelper.UpdateDiscountMultiplier(_summaryItemDetailsforEditNetPrice.UpdatedDiscountMultiplier, 16, false);
    }

    [When(@"the estimator edits labor for the content search item")]
    public void WhenTheEstimatorEditsLaborForTheContentSearchItem()
    {
      _summaryHelper.UpdateLabor(_summaryItemDetailsforEditNetPrice.UpdatedLaborHrs, 16, false);
    }

    [Then(@"the Summary item details after editing net price for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingNetPriceForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(_summaryItemDetailsforEditNetPrice, 0);
      _summaryHelper.AssertHelper(_summaryItemDetailsforEditNetPrice.UpdatedDiscountMultiplier, _summaryItemDetailsforEditNetPrice.TotalPrice, _summaryItemDetailsforEditNetPrice.TotalPriceInFooter, false);
    }

    [Then(@"the Summary item details after editing discount multiplier for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingDiscountMultiplierForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(_summaryItemDetailsforEditDiscountMultiplier, 0);
      _summaryHelper.AssertHelper(_summaryItemDetailsforEditDiscountMultiplier.UpdatedDiscountMultiplier, _summaryItemDetailsforEditDiscountMultiplier.TotalPrice, _summaryItemDetailsforEditDiscountMultiplier.TotalPriceInFooter, false);
    }

    [Then(@"the Summary item details after editing labor for a count based trade service item")]
    public void ThenTheSummaryItemDetailsAfterEditingLaborForACountBasedTradeServiceItem()
    {
      _assertHelper.AssertHelper_SummaryGrid(_summaryItemDetailsforEditLabor, 0);
      _summaryHelper.AssertHelper(_summaryItemDetailsforEditLabor.TotalLaborHrs, false);
    }

  
  }
}

