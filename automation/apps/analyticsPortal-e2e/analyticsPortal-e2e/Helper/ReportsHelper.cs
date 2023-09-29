using analyticsPortal_e2e.Pages.Reports;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class ReportsHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly ReportFiltersAndDataPage _mfgReportsPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private WaitHelper _waitHelper;
    private readonly ScenarioContext _scenarioContext;

    public ReportsHelper(WebDriverManager webDriverManager, ITestOutputHelper output, ScenarioContext scenarioContext, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _mfgReportsPage = new ReportFiltersAndDataPage(_webDriverManager);
      _scenarioContext = scenarioContext;
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
    }

    public ReportMatrix CaptureDataFromReport()
    {
      string getGridFirstColumnRow = _mfgReportsPage.GetTextGridFirstColumnRow(0);

      ReportMatrix capturedData = new ReportMatrix                        //  populate ReportMatrix struct from text and data-values from report
      {
        allFilterTitles = _mfgReportsPage.GetAllFilterTitles(),
        allSummaryStatTitles = _mfgReportsPage.GetAllSummaryStatisticsTitles(),   // (0)=DateRange, Summ Stat headings
        allSummaryStats = _mfgReportsPage.GetAllSummaryStatistictsFields(),       
        allGridEntireRow = _mfgReportsPage.GetAllGridDataEntireRow()              // table data
      };

      _output.WriteLine(" >>> CaptureDataFromReport():  GridFirstColFirstRow= " + getGridFirstColumnRow);
      return capturedData;
    }

    public IDictionary<string, bool> ValidateItemSearchReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;
      int rowsMax = 20;

      for (int x=0; x < 6; x++)                         // validate first 6 entries of Summary Statistic data-values captured
      {
        var data = reportData.allSummaryStats[x];
        bool dataResult = isDataValid(data);      
        if (!dataResult) summaryStatsResult = false;   // Result variable initialized to TRUE. Set Result to FALSE on any failure
        if (data == "(Blank)") numberBlankValuesSummaryStats += 1;
      }
      if (numberBlankValuesSummaryStats > 4) summaryStatsResult = false;    // Set Result to FALSE if (Blank) entry more than 4 times

      if (reportName == "ItemSearch2") rowsMax = 5; 
      for (int y=0; y<2; y++)                          // validate data from the first 2 rows of each sub-report (grid) captured
      {
        var dataGrid = reportData.allGridEntireRow[y];           // Searches By Company
        var dataGrid1 = reportData.allGridEntireRow[y + rowsMax];     // Searches By Items

        bool dataResultGrid = isRowValidIncludingDateString(dataGrid);
        bool dataResultGrid1 = isRowValidIncludingDateString(dataGrid1);
        if (!dataResultGrid) gridResult = false;
        if (!dataResultGrid1) gridResult = false;
      }

      List<string> jsonDataSummStatTitles = _dataHelper.GetManufacturerReportsData("ItemSearchSummary");  // read SummaryStatistics titles from JSON data file
      List<string> jsonDataFilterTitles = _dataHelper.GetManufacturerReportsData("ItemSearchFilters");    // read Filter titles from JSON data file

      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      validationDict.Add("SummaryStatsTitles", jsonDataSummStatTitles.SequenceEqual(reportData.allSummaryStatTitles));  // check elements in each list are equal, same order
      validationDict.Add("FilterTitles", jsonDataFilterTitles.SequenceEqual(reportData.allFilterTitles));      
      validationDict.Add("SummaryStatsReportData", summaryStatsResult);
      validationDict.Add("gridReportData", gridResult);

      return validationDict;
    }

    public bool compareResults(ReportMatrix reportData, ReportMatrix reportData2)
    {
      IDictionary<string, bool> compareDataDict = new Dictionary<string, bool>();
      bool a = reportData.allSummaryStats != reportData2.allSummaryStats;
      bool b = reportData.allGridEntireRow != reportData2.allGridEntireRow;
      bool dataValidation = true;
      compareDataDict.Add("SummaryStatsReportData", a);
      compareDataDict.Add("gridReportData", b);

      for (int y = 0; y < 2; y++)                          // validate data from rows captured
      {
        var dataGrid = reportData2.allGridEntireRow[y];    
        bool dataResultGrid = isRowValid(dataGrid);
        if (!dataResultGrid) dataValidation = false;
      }
      return a && b && dataValidation;
    }

    public IDictionary<string, bool> ValidateTCCReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;

      for (int x = 0; x < 3; x++)                         // validate all 3 entries of Summary Statistic data-values captured
      {
        var data = reportData.allSummaryStats[x];
        bool dataResult = isDataValid(data);
        if (!dataResult) summaryStatsResult = false;   
        if (data == "(Blank)") numberBlankValuesSummaryStats += 1;
      }
      if (numberBlankValuesSummaryStats > 2) summaryStatsResult = false; 

      int z = 5;
      if (reportName == "TCC2") z = 1;
      for (int y = 0; y < z; y++)                          // validate data from the first Z rows of report
      {
        var dataGrid = reportData.allGridEntireRow[y];
        bool dataResultGrid = isRowValid(dataGrid);
        if (!dataResultGrid) gridResult = false;
      }

      List<string> jsonDataSummStatTitles = _dataHelper.GetInternalUserReportsData("TCCSummary"); 
      List<string> jsonDataFilterTitles = _dataHelper.GetInternalUserReportsData("TCCFilters");

      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      bool isEqualSummStatsTitles = Enumerable.SequenceEqual(jsonDataSummStatTitles.OrderBy(e => e), (reportData.allSummaryStatTitles).OrderBy(e => e));
      bool isEqualFilterTitles = Enumerable.SequenceEqual(jsonDataFilterTitles.OrderBy(e => e), (reportData.allFilterTitles).OrderBy(e => e));
      validationDict.Add("SummaryStatsTitles", isEqualSummStatsTitles);  // check elements in each list are equal, ignoring order
      validationDict.Add("FilterTitles", isEqualFilterTitles);
      validationDict.Add("SummaryStatsReportData", summaryStatsResult);
      validationDict.Add("gridReportData", gridResult);

      return validationDict;
    }

    public IDictionary<string, bool> ValidateContentHealthReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;

      for (int x = 0; x < 4; x++)                         // validate all 4 entries of Summary Statistic data-values captured
      {
        var data = reportData.allSummaryStats[x];
        bool dataResult = isDataValid(data);
        if (!dataResult) summaryStatsResult = false;  
        if (data == "(Blank)") numberBlankValuesSummaryStats += 1;
      }
      if (numberBlankValuesSummaryStats > 2) summaryStatsResult = false;  

      int z = 5;
      if (reportName == "ContentHealth2") z = 1; 
      for (int y=0; y < z; y++)                          // validate data from the first Z rows of report
      {
        var dataGrid = reportData.allGridEntireRow[y];
        bool dataResultGrid = isRowValid(dataGrid);
        if (!dataResultGrid) gridResult = false;
      }

      List<string> jsonDataSummStatTitles = _dataHelper.GetManufacturerReportsData("ContentHealthSummary");
      List<string> jsonDataFilterTitles = _dataHelper.GetManufacturerReportsData("ContentHealthFilters");

      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      bool isEqualSummStatsTitles = Enumerable.SequenceEqual(jsonDataSummStatTitles.OrderBy(e => e), (reportData.allSummaryStatTitles).OrderBy(e => e));
      bool isEqualFilterTitles = Enumerable.SequenceEqual(jsonDataFilterTitles.OrderBy(e => e), (reportData.allFilterTitles).OrderBy(e => e));
      validationDict.Add("SummaryStatsTitles", isEqualSummStatsTitles);  // check elements in each list are equal, ignoring order
      validationDict.Add("FilterTitles", isEqualFilterTitles);
      validationDict.Add("SummaryStatsReportData", summaryStatsResult);
      validationDict.Add("gridReportData", gridResult);

      return validationDict;
    }

    public bool isDataValid(string data)
    {
      Regex rx = new Regex(@"^[$a-zA-Z0-9\,.()]+$");         // valid data includes: numbers, letters, comma, period, $ sign only
      return rx.IsMatch(data);
    }

    public bool isRowValidIncludingDateString(string data)
    {
      Regex rx = new Regex(@"[$a-zA-Z0-9\s\,.()]+$");         // valid data includes: numbers, letters, white space, comma, period, $ sign only
      bool rxDataFormat = rx.IsMatch(data);
      string pattern = "[0-1]?[0-9]/[0-9]{2}/[0-9]{4}";     // verify a date string with format: dd/mm/yyyy  in the row of data
      bool rxContainsDateString = Regex.IsMatch(data, pattern);
      return rxDataFormat && rxContainsDateString;
    }

    public bool isRowValid(string data)
    {
      Regex rx = new Regex(@"[$a-zA-Z0-9\s\,.]+$");
      bool rxDataFormat = rx.IsMatch(data);
      return rxDataFormat;
    }

    public void SelectFilters(string reportName)
    {
      _output.WriteLine(">>>> SelectFilters to change on the report...");
      switch (reportName)
      {
        case "ItemSearch":
          _mfgReportsPage.ClickChevronDown(1);        // clicks the first dropdown-filter - ItemSearch: Company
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
          break;
        case "ContentHealth":
          _mfgReportsPage.ClickChevronDown(0);        // clicks the first dropdown-filter - ItemSearch: Company
          _mfgReportsPage.MoveToFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(2);    // clicks the 3rd checkbox on first filter selection
          _mfgReportsPage.ClickAllFilterCheckbox(3);
          _mfgReportsPage.ClickAllFilterCheckbox(4);
          _mfgReportsPage.ClickChevronUp();
          _mfgReportsPage.ClickChevronDown(1);        // clicks drop-down filter at position 2
          _waitHelper.PowerNap("medium");
          _mfgReportsPage.FindChevronUpElement();
          _mfgReportsPage.FindSelectAllCheckboxText();
          _mfgReportsPage.ClickAllFilterCheckbox(15);   // clicks the 3rd checkbox on second filter selection
          _mfgReportsPage.ClickChevronUp();
          _waitHelper.PowerNap("medium");
          break;
        case "TrimbleConstructionContent":
          _mfgReportsPage.ClickChevronDown(1);        // clicks the second dropdown-filter - ItemSearch: Company
          _mfgReportsPage.MoveToFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(2);    // clicks the 3rd checkbox on first filter selection
          _mfgReportsPage.ClickAllFilterCheckbox(3);
          _mfgReportsPage.ClickAllFilterCheckbox(4);
          _mfgReportsPage.ClickChevronUp();
          _mfgReportsPage.ClickChevronDown(2);        // clicks drop-down filter at position 2
          _waitHelper.PowerNap("medium");
          _mfgReportsPage.FindChevronUpElement();
          _mfgReportsPage.FindSelectAllCheckboxText();
          _mfgReportsPage.ClickAllFilterCheckbox(15);   // clicks the 3rd checkbox on second filter selection
          _mfgReportsPage.ClickChevronUp();
          _waitHelper.PowerNap("medium");
          break;
      }
    }
  }
}
