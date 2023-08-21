using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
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
    private readonly CANavHelper _caNavHelper;
    private readonly ReportsPage _reportsPage;
    private readonly ManufacturerReportsPage _mfgReportsPage;
    private readonly ReportsHelper _reportsHelper;
    private WaitHelper _waitHelper;
    private ReportMatrix _itemSearchReport;

    public ManufacturerReportSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _reportsPage = new ReportsPage(webDriverManager);
      _caNavHelper = new CANavHelper(_webDriverManager, output);
      _mfgReportsPage = new ManufacturerReportsPage(webDriverManager);
      _reportsHelper = new ReportsHelper(webDriverManager, output);
      _waitHelper = waitHelper;
      _output = output;
    }

    [When(@"User opens the (.*) report and loads report data")]
    public void WhenUserOpensTheReportAndLoadsReportData(string reportName)
    {
      int iFrameIndex = _caNavHelper.ReportsPageRefresh(reportName);              // Navigates to specified tab on Reports page

      _mfgReportsPage.SwitchToIframe(iFrameIndex);
      _waitHelper.PowerNap("small");
      string titleText = _mfgReportsPage.GetTitleSummaryStatisticBox(0);          // get title on first Summary Statistic box 
      string abc = _mfgReportsPage.GetTextFirstSummaryStatistic();                // get data value in first Summary Statistic box
      string getGridFirstColumnRow = _mfgReportsPage.GetTextGridFirstColumnRow(0);

      _itemSearchReport = new ReportMatrix                        //  populate ReportMatrix struct from an text and data-values on specified report
      {
        allFilterTitles = _mfgReportsPage.GetAllFilterTitles(),
        allSummaryStatTitles = _mfgReportsPage.GetAllSummaryStatisticsTitles(),   // 10 matches: (0)=DateRange selector, 1-6= Summ Stat headings, 7-10= Section headings
        allSummaryStats = _mfgReportsPage.GetAllSummaryStatistictsFields(),       // 6 matches, for ItemSearch report
        allGridEntireRow = _mfgReportsPage.GetAllGridDataEntireRow()              // 3 matches: Search by Company table, Search by Items table, Search by Location table
      };

      _mfgReportsPage.SwitchToParentFrame();                            // switch back to Parent Iframe, for subsequent tests
    }

    [Then(@"Report data is displayed")]
    public void ThenTheReportDataIsDisplayed()
    {
      IDictionary<string, bool> validationResults = _reportsHelper.ValidateItemSearchReport(_itemSearchReport, "ItemSearch");

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);                                      // assertion on text and data captured from the Reports page 
      }

      _output.WriteLine("[]  All done!");
    }
  }
}
