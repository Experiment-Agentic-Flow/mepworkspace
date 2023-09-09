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
    private readonly CANavHelper _caNavHelper;
    private readonly ReportsPage _reportsPage;
    private readonly ManufacturerReportsPage _mfgReportsPage;
    private readonly ReportsHelper _reportsHelper;
    private WaitHelper _waitHelper;
    private ReportMatrix _itemSearchReport;
    private ReportMatrix _itemSearchReport2;
    private ReportMatrix _trimbleConstructionContentReport;
    private ReportMatrix _trimbleConstructionContentReport2;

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

    [When(@"User opens (.*) report and views titles and report data")]
    public void WhenUserOpensReportAndLoadsReportData(string reportName)
    {
      int iFrameIndex = _caNavHelper.ReportsPageRefresh(reportName);       // Navigates to specified report on Reports page
      _mfgReportsPage.SwitchToIframe(iFrameIndex);

      switch (reportName)
      {
        case "ItemSearch":
          _itemSearchReport = _reportsHelper.CaptureDataFromReport();
          break;
        case "TrimbleConstructionContent":
          _trimbleConstructionContentReport = _reportsHelper.CaptureDataFromReport();
          break;
      }
    }

    [Then(@"Report data is displayed")]
    public void ThenTheReportDataIsDisplayed()
    {
      IDictionary<string, bool> validationResults = _reportsHelper.ValidateItemSearchReport(_itemSearchReport, "ItemSearch1");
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
      IDictionary<string, bool> validationResults = _reportsHelper.ValidateItemSearchReport(_itemSearchReport, "ItemSearch2");

      foreach (var (key, value) in validationResults)
      {
        _output.WriteLine($" --- {key}: {value}");
        Assert.True(value);                              
      }

      _waitHelper.PowerNap("large");
      _output.WriteLine("[] Now to change the report filters...");
      _mfgReportsPage.ClickChevronDown(1);        // clicks the first dropdown-filter 'Company' 
      _mfgReportsPage.MoveToFilterCheckbox(2);
      _mfgReportsPage.ClickFilterCheckbox2(2);    // clicks the 3rd checkbox on first filter selection
      _mfgReportsPage.ClickFilterCheckbox2(3); 
      _mfgReportsPage.ClickFilterCheckbox2(4); 
      _mfgReportsPage.ClickChevronUp();
      _mfgReportsPage.ClickChevronDown(3);        // clicks drop-down filter at position 3
      _waitHelper.PowerNap("large");
      _mfgReportsPage.ClickFilterCheckbox2(15);   // clicks the 3rd checkbox on second filter selection
      _mfgReportsPage.ClickChevronUp();
      _waitHelper.PowerNap("large");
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
