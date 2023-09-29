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
    private ReportMatrix _reportData;
    private ReportMatrix _reportData2;

    public ManufacturerReportSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _scenarioContext = scenarioContext;
      _reportsPage = new ReportsPage(webDriverManager);
      _caNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      _mfgReportsPage = new ReportFiltersAndDataPage(webDriverManager);
      _waitHelper = waitHelper;
      _reportsHelper = new ReportsHelper(webDriverManager, output, _scenarioContext, _waitHelper);
      _output = output;
    }

    [When(@"User opens (.*) report and views titles and report data")]
    public void WhenUserOpensReportAndViewsTitlesAndReportData(string reportName)
    {
      int iFrameIndex = _caNavHelper.ReportsPageRefresh(reportName);       // Navigates to specified report on Reports page
      _mfgReportsPage.SwitchToIframe(iFrameIndex);
      _scenarioContext.Add("ReportName", reportName);
      _reportData = _reportsHelper.CaptureDataFromReport();                // capture initial values from Report
    }

    [Then(@"Report data is displayed")]
    public void ThenTheReportDataIsDisplayed()
    {
      IDictionary<string, bool> validationResults = null;

      switch (_scenarioContext.Get<string>("ReportName"))
      {
        case "ContentHealth":
          validationResults = _reportsHelper.ValidateContentHealthReport(_reportData, "ContentHealth1"); // run validation on initial values captured from Report
          break;
        case "ItemSearch":
          validationResults = _reportsHelper.ValidateItemSearchReport(_reportData, "ItemSearch1");      // run validation on initial values captured from Report
          break;
        case "TrimbleConstructionContent":
          validationResults = _reportsHelper.ValidateTCCReport(_reportData, "TCC1");                 // run validation on initial values captured from Report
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
      string reportName = _scenarioContext.Get<string>("ReportName");   
      IDictionary<string, bool> validationResults = null;       

      switch (reportName)                      // run validation on initial values captured from Report
      {
        case "ContentHealth":
          validationResults = _reportsHelper.ValidateContentHealthReport(_reportData, "ContentHealth1");
          break;
        case "ItemSearch":
          validationResults = _reportsHelper.ValidateItemSearchReport(_reportData, "ItemSearch1");
          break;
        case "TrimbleConstructionContent":
          validationResults = _reportsHelper.ValidateTCCReport(_reportData, "TCC1");
          break;
      }

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);                              
      }

      _reportsHelper.SelectFilters(reportName);
      _reportData2 = _reportsHelper.CaptureDataFromReport();  // capture new values from Report
    }

    [Then(@"The report data has reloaded after filter selections completed")]
    public void ThenTheReportDataHasChangedAfterFilterSelectionsCompleted()
    {
      bool result = false;
      IDictionary<string, bool> validationResults = null;
      string reportName = _scenarioContext.Get<string>("ReportName");;

      switch (reportName)                      // run validation after filters selected and new values captured from Report
      {
        case "ContentHealth":
          validationResults = _reportsHelper.ValidateContentHealthReport(_reportData2, "ContentHealth2");
          break;
        case "ItemSearch":
          validationResults = _reportsHelper.ValidateItemSearchReport(_reportData2, "ItemSearch2");
          break;
        case "TrimbleConstructionContent":
          validationResults = _reportsHelper.ValidateTCCReport(_reportData2, "TCC2");
          break;
      }

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);
      }

      result = _reportsHelper.compareResults(_reportData, _reportData2);        // compare the values captured from first run, second run
      _mfgReportsPage.SwitchToParentFrame();
      Assert.True(result);  
    }
  }
}
