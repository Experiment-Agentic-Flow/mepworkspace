using System;
using TechTalk.SpecFlow;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow.Assist;
using Xunit;
using hcui_e2e.TestData.Summary;
using Newtonsoft.Json;
using System.Collections.Generic;
using hcui_e2e.Helpers.Summary;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemLaborSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private NavigationMenuPage _navigationMenuPage;
    private ContentSearchHelper _contentSearchHelper;
    private SummaryPage _summaryPage;
    private string _scenarioRegionIndustry;
    private SummaryHelper _summaryHelper;

    string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    string summaryData = File.ReadAllText(@"TestData/Summary/SummaryGridData.json");
    SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[0];
    SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[1];
    SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[5];


    public EditItemLaborSteps(ScenarioContext scenarioContext, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, SummaryPage summaryPage, NavigationMenuPage navigationMenuPage, SummaryHelper summaryHelper)
    {
      _auditTrailPage = auditTrailPage;
      _scenarioContext = scenarioContext;
      _customItemHelper = customItemHelper;
      _contentSearchHelper = contentSearchHelper;
      _summaryPage = summaryPage;
      _navigationMenuPage = navigationMenuPage;
      _summaryHelper = summaryHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator edits labor for the custom item")]
    public void WhenTheEstimatorEditsLaborForTheCustomItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForCustomItems, 0, SummaryGridColumns.labor);
    }

    [Then(@"the total labor on grid and total labor on the footer for the custom item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheCustomItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditLabor(_scenarioRegionIndustry, _summaryDataForCustomItems, 0);
    }

    [When(@"the estimator edits labor for the content search item")]
    public void WhenTheEstimatorEditsLaborForTheContentSearchItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForContentSearchItems, 0, SummaryGridColumns.labor);
    }

    [Then(@"the total labor on grid and total labor on the footer for the content search item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheContentSearchItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditLabor(_scenarioRegionIndustry, _summaryDataForContentSearchItems, 0);
    }

    [When(@"the estimator edits labor for the assembly item")]
    public void WhenTheEstimatorEditsLaborForTheAssemblyItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0, SummaryGridColumns.labor);
    }

    [Then(@"the total labor on grid and total labor on the footer for the assembly item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheAssemblyItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditLabor(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0);
    }
  }
}
