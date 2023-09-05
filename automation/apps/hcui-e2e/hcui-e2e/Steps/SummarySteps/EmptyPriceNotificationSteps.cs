using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.Summary;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EmptyPriceNotificationSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CustomItemHelper _customItemHelper;
    private EstimateLineItemData _customLengthItemEmtpyPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[6];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;
    private List<SummaryGridData> summaryDataList = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"));
    private string _scenarioRegionIndustry;

    public EmptyPriceNotificationSteps(AuditTrailPage auditTrailPage, CustomItemHelper customItemHelper, ProjectHelper projectHelper, SummaryHelper summaryHelper, SummaryPage summaryPage, ScenarioContext scenarioContext)
    {
      _auditTrailPage = auditTrailPage;
      _customItemHelper = customItemHelper;
      _projectHelper = projectHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the estimator creates a custom item with empty price")]
    public void GivenTheEstimatorCreatesACustomItemWithEmptyPrice()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customLengthItemEmtpyPrice);
    }

    [Given(@"the estimator view the notification of empty price item")]
    public void GivenTheEstimatorViewTheNotificationOfEmptyPriceItem()
    {
      _summaryHelper.ViewEmptyPriceNotification();
    }

    [When(@"the estimator view the notification of empty price item")]
    public void WhenTheEstimatorViewTheNotificationOfEmptyPriceItem()
    {
      _summaryHelper.ViewEmptyPriceNotification();
    }

    [When(@"the estimator clears out the applied filter")]
    public void WhenTheEstimatorClearsOutTheAppliedFilter()
    {
      _summaryHelper.ClearEmptyPriceNotification();
    }

    [Then(@"the correct number of filtered items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfFilteredItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(1, _summaryPage.ReturnNoOfRowsInSummaryGrid());
    }

    [Then(@"the length based Custom item with empty price is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemWithEmptyPriceIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItemWithEmptyPrice = new List<SummaryGridData>() { summaryDataList[19] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItemWithEmptyPrice);
    }

    [Then(@"the correct number of items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(4, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      _projectHelper.DeleteAllProjects();
    }
  }
}
