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

    string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    string summaryData = File.ReadAllText(@"TestData/Summary/SummaryGridData.json");

    public EditItemLaborSteps(ScenarioContext scenarioContext, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, SummaryPage summaryPage, NavigationMenuPage navigationMenuPage)
    {
      _auditTrailPage = auditTrailPage;
      _scenarioContext = scenarioContext;
      _customItemHelper = customItemHelper;
      _contentSearchHelper = contentSearchHelper;
      _summaryPage = summaryPage;
      _navigationMenuPage = navigationMenuPage;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator edits labor for the item")]
        public void WhenTheEstimatorEditsLaborForTheItem()
        {
      _summaryPage.EnterNewValueInGridCell(_scenarioRegionIndustry, summaryData, 0, SummaryGridColumns.labor);
    }

    [Then(@"the total labor for the custom item is correct")]
    public void ThenTheLaborForTheCustomItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalLaborCI), _summaryPage.GetGridCellValue(0, SummaryGridColumns.laborTotal));
    }


    [Then(@"the total labor on the footer of custom item page is correct")]
    public void ThenTheTotalLaborOnTheFooterOfCustomItemPageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalLaborOnFooterCI), _summaryPage.TotalLaborOnFooter());
    }


    [Then(@"the total labor for the item is correct")]
        public void ThenTheTotalLaborForTheItemIsCorrect()
        {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalLabor), _summaryPage.GetGridCellValue(0, SummaryGridColumns.laborTotal));
    }

    [Then(@"the total labor on the footer of the page is correct")]
        public void ThenTheTotalLaborOnTheFooterOfThePageIsCorrect()
        {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalLaborOnFooter), _summaryPage.TotalLaborOnFooter());

    }

    [Then(@"the total labor for the assembly item is correct")]
    public void ThenTheTotalLaborForTheAssemblyItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalALabor), _summaryPage.GetGridCellValue(0, SummaryGridColumns.laborTotal));
    }

    [Then(@"the total labor on the footer of the assembly page is correct")]
    public void ThenTheTotalLaborOnTheFooterOfTheAssemblyPageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalLaborOnAFooter), _summaryPage.TotalLaborOnFooter());
    }
  }
}
