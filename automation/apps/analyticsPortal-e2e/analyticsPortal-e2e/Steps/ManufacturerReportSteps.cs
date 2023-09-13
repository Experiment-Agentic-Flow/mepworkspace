using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages.Reports;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct ReportMatrix                                 // data structure for passing values used throughout all Reports processing
  {
    public List<string> allFilterTitles;      
    public List<string> allSummaryStatTitles;   
    public List<string> allSummaryStats;    
    public List<string> allGridEntireRow;    
  }

  [Binding]
  public class ManufacturerReportSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private readonly CANavHelper _caNavHelper;
    private readonly ReportsPage _reportsPage;
    private readonly ReportFiltersAndDataPage _mfgReportsPage;
    private readonly ReportsHelper _reportsHelper;
    private WaitHelper _waitHelper;
    private ReportMatrix _itemSearchReport;
    private ReportMatrix _itemSearchReport2;
    private ReportMatrix _reportData;

    public ManufacturerReportSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _scenarioContext = scenarioContext;
      _reportsPage = new ReportsPage(webDriverManager);
      _caNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      _mfgReportsPage = new ReportFiltersAndDataPage(webDriverManager);
      _reportsHelper = new ReportsHelper(webDriverManager, output);
      _waitHelper = waitHelper;
      _output = output;
    }

    [When(@"User opens (.*) report and views titles and report data")]
    public void WhenUserOpensReportAndLoadsReportData(string reportName)
    {
      int iFrameIndex = _caNavHelper.ReportsPageRefresh(reportName);       // Navigates to specified report on Reports page
      _output.WriteLine(" >>>> iFrameIndex= " + iFrameIndex);
      _mfgReportsPage.SwitchToIframe(iFrameIndex);

      _scenarioContext.Add("ReportName", reportName);
      _reportData = _reportsHelper.CaptureDataFromReport();
    }

    [Then(@"Report data is displayed")]
    public void ThenTheReportDataIsDisplayed()
    {
      IDictionary<string, bool> validationResults = null;

      switch (_scenarioContext.Get<string>("ReportName"))
      {
        case "ItemSearch":
          validationResults = _reportsHelper.ValidateItemSearchReport(_reportData, "ItemSearch1");
          break;
        case "TrimbleConstructionContent":
          validationResults = _reportsHelper.ValidateTCCReport(_reportData, "TCC");
          break;
      }

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);                                      // assertion on text and data captured from the Reports page 
      }

      _mfgReportsPage.SwitchToParentFrame();                     // switch back to Parent Iframe, for subsequent tests
    }

    [When(@"Report filters are selected and report data checked again")]
    public void WhenReportFiltersAreSelectedAndReportDataCheckedAgain()
    {
      // capture initial values from Report
      IDictionary<string, bool> validationResults = _reportsHelper.ValidateItemSearchReport(_reportData, "ItemSearch2");

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);                              
      }

      _output.WriteLine("[] Now to change the report filters...");
      _mfgReportsPage.ClickChevronDown(1);        // clicks the first dropdown-filter 'Company' 
      _mfgReportsPage.MoveToFilterCheckbox(2);
      _mfgReportsPage.ClickAllFilterCheckbox(2);    // clicks the 3rd checkbox on first filter selection
      _mfgReportsPage.ClickAllFilterCheckbox(3); 
      _mfgReportsPage.ClickAllFilterCheckbox(4); 
      _mfgReportsPage.ClickChevronUp();
      _mfgReportsPage.ClickChevronDown(3);        // clicks drop-down filter at position 3
      _waitHelper.PowerNap("medium");
      _mfgReportsPage.FindChevronUpElement();
      _mfgReportsPage.FindSelectAllCheckboxText();
      _mfgReportsPage.ClickAllFilterCheckbox(15);   // clicks the 3rd checkbox on second filter selection
      _mfgReportsPage.ClickChevronUp();
      _waitHelper.PowerNap("medium");
      _itemSearchReport2 = _reportsHelper.CaptureDataFromReport();  // capture new values from Report
    }

    [Then(@"The report data has reloaded after filter selections completed")]
    public void ThenTheReportDataHasChangedAfterFilterSelectionsCompleted()
    {
      bool result = _reportsHelper.compareItemSearchData(_itemSearchReport, _itemSearchReport2);
      _output.WriteLine("[]  All done!");
      _waitHelper.PowerNap("large");
      _mfgReportsPage.ClickFilterClearSelectionsButton(3);      // clicks 'Clear Selections' button on filter at position 3
      _waitHelper.PowerNap("small");
      _mfgReportsPage.ClickChevronDown(1);
      _mfgReportsPage.ClickFilterClearSelectionsButton(1);
      _waitHelper.PowerNap("large");
      _mfgReportsPage.SwitchToParentFrame();
      Assert.True(result);  
    }
  }
}
