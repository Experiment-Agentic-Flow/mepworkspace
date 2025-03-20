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

    public ReportsHelper(WebDriverManager webDriverManager, ITestOutputHelper output, ScenarioContext scenarioContext, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _mfgReportsPage = new ReportFiltersAndDataPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
    }

    public ReportMatrix CaptureDataFromReport()
    {
      string getGridFirstColumnRow = _mfgReportsPage.GetTextGridFirstColumnRow(0);

      ReportMatrix capturedData = new ReportMatrix                  // populate ReportMatrix struct from text and data-values captured from report
      {
        allFilterTitles = _mfgReportsPage.GetAllFilterTitles(),
        allSummaryStatTitles = _mfgReportsPage.GetAllSummaryStatisticsTitles(),   // (0)=DateRange, Summ Stat headings
        allSummaryStats = _mfgReportsPage.GetAllSummaryStatistictsFields(),       
        allGridEntireRow = _mfgReportsPage.GetAllGridDataEntireRow()              // table data
      };

      _output.WriteLine(" ~~~ CaptureDataFromReport():  GridFirstColFirstRow= " + getGridFirstColumnRow);
      return capturedData;
    }

    public IDictionary<string, bool> ValidateItemSearchReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      string dataGrid1 = "";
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

      if (reportName == "ItemSearch2") rowsMax = 2; 
      for (int y=0; y<2; y++)                          // validate data from the first 2 rows of each sub-report (grid) captured
      {
        string dataGrid = reportData.allGridEntireRow[y];           // Searches By Company
       if(rowsMax == 2)
       {
         dataGrid1 = reportData.allGridEntireRow[rowsMax];
       }
       else
       {
         dataGrid1 = reportData.allGridEntireRow[y + rowsMax];
       }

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
      bool summaryStatsData = reportData.allSummaryStats.SequenceEqual(reportData2.allSummaryStats);    //  if TRUE, the report data is same after filtering
      bool gridReportData = reportData.allGridEntireRow.SequenceEqual(reportData2.allGridEntireRow);
      bool dataValidation = true;

      for (int y = 0; y < 2; y++)                          // validate data from rows captured
      {
        var dataGrid = reportData2.allGridEntireRow[y];    
        bool dataResultGrid = isRowValid(dataGrid);
        if (!dataResultGrid) dataValidation = false;      // Set to FALSE if any false entry for 'dataResultGrid'
      }

      bool testDataIsMatching = summaryStatsData && gridReportData && dataValidation;
      _output.WriteLine(" ~~~ CompareResults():  dataIsMatching= {0}", testDataIsMatching);
      return testDataIsMatching;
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
      Regex rx = new Regex(@"[$a-zA-Z0-9\s\,.()]+$");       // valid data includes: $ sign, letters, numbers, white space, comma, period, ()
      bool rxDataFormat = rx.IsMatch(data);
      //string pattern = "[0-1]?[0-9]/[0-9]{2}/[0-9]{4}";     // verify a date string with format: dd/mm/yyyy  in the row of data
      string pattern = "day,\\s\\w*\\s\\d{1,2},\\s\\d{4}$";     // verify a date string with format: month(text), day(d), year(d)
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
      switch (reportName)
      {
        case "ItemSearch":
          _mfgReportsPage.ClickChevronDown(1);         // selects drop-down filter:  Company
          _mfgReportsPage.MoveToFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(2);   // clicks 3rd checkbox
          _mfgReportsPage.ClickAllFilterCheckbox(3);   // clicks 4th checkbox
          _mfgReportsPage.ClickAllFilterCheckbox(4);   // clicks 5th checkbox
          _mfgReportsPage.ClickChevronUp();
          _mfgReportsPage.ClickChevronDown(3);         // selects drop-down filter:  Product Category
          break;
        case "ContentHealth":
          _mfgReportsPage.ClickChevronDown(0);         // selects drop-down filter:  Commodity
          _mfgReportsPage.MoveToFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(3);
          _mfgReportsPage.ClickAllFilterCheckbox(4);
          _mfgReportsPage.ClickChevronUp();
          _mfgReportsPage.ClickChevronDown(1);        // selects drop-down filter:  Type
          break;
        case "TrimbleConstructionContent":
          _mfgReportsPage.ClickChevronDown(1);        // selects drop-down filter:  Component Group
          _mfgReportsPage.MoveToFilterCheckbox(2);
          _mfgReportsPage.ClickAllFilterCheckbox(2);  
          _mfgReportsPage.ClickAllFilterCheckbox(3);
          _mfgReportsPage.ClickAllFilterCheckbox(4);
          _mfgReportsPage.ClickChevronUp();
          _mfgReportsPage.ClickChevronDown(2);        // selects drop-down filter:  Product Class
          break;
      }
      _waitHelper.PowerNap("medium");
      _mfgReportsPage.FindChevronUpElement();
      _mfgReportsPage.ClickAllFilterCheckbox(15);    // clicks the 3rd checkbox on second filter selection
      _mfgReportsPage.ClickChevronUp();
      _waitHelper.PowerNap("medium");
    }
  }
}
