using analyticsPortal_e2e.Pages.Reports;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class ReportsHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly ManufacturerReportsPage _mfgReportsPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    //private ReportMatrix _itemSearchReport;

    public ReportsHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _mfgReportsPage = new ManufacturerReportsPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _output = output;
    }

    public ReportMatrix CaptureDataFromReport()
    {
      //string firstSummStatTitle = _mfgReportsPage.GetTitleSummaryStatisticBox(0);          // get title on first Summary Statistic box 
      //string firstSummStatData = _mfgReportsPage.GetTextFirstSummaryStatistic();                // get data value in first Summary Statistic box
      //string getGridFirstColumnRow = _mfgReportsPage.GetTextGridFirstColumnRow(0);

      ReportMatrix itemSearchReport = new ReportMatrix                        //  populate ReportMatrix struct from an text and data-values on specified report
      {
        allFilterTitles = _mfgReportsPage.GetAllFilterTitles(),
        allSummaryStatTitles = _mfgReportsPage.GetAllSummaryStatisticsTitles(),   // 10 matches: (0)=DateRange selector, 1-6= Summ Stat headings, 7-10= Section headings
        allSummaryStats = _mfgReportsPage.GetAllSummaryStatistictsFields(),       // 6 matches, for ItemSearch report
        allGridEntireRow = _mfgReportsPage.GetAllGridDataEntireRow()              // 3 matches: Search by Company table, Search by Items table, Search by Location table
      };

      return itemSearchReport;
    }

    public IDictionary<string, bool> ValidateItemSearchReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;

      _output.WriteLine(">>>> ValidateItemSearchReport(),  reportName= " + reportName );
      for (int x=0; x < 6; x++)                         // validate first 6 entries of Summary Statistic data-values captured
      {
        var data = reportData.allSummaryStats[x];
        bool dataResult = isDataValid(data);      
        if (!dataResult) summaryStatsResult = false;   // Result variable initialized to TRUE. Set Result to FALSE on any validation failure
        if (data == "(Blank)") numberBlankValuesSummaryStats += 1;
      }
      if (numberBlankValuesSummaryStats > 4) summaryStatsResult = false;    // Set Result to FALSE if (Blank) entry more than 4 times

      for (int y=0; y<2; y++)                          // validate data from the first 2 rows of each sub-report (grid) captured
      {
        var dataGrid = reportData.allGridEntireRow[y];           // Searches By Company
        var dataGrid1 = reportData.allGridEntireRow[y + 20];     // Searches By Items
        var dataGrid2 = reportData.allGridEntireRow[y + 40];     // Searches By Location

        bool dataResultGrid = isRowValid(dataGrid);
        _output.WriteLine("%%%%%%  allGridEntireRow  row# " + y + "   data= " + dataGrid + ", dataResult= " + dataResultGrid);
        bool dataResultGrid1 = isRowValid(dataGrid1);
        bool dataResultGrid2 = isRowValid(dataGrid2);
        if (!dataResultGrid) gridResult = false;
        if (!dataResultGrid1) gridResult = false;
        if (!dataResultGrid2) gridResult = false;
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

    public bool compareItemSearchData(ReportMatrix reportData, ReportMatrix reportData2)
    {
      IDictionary<string, bool> compareDataDict = new Dictionary<string, bool>();
      compareDataDict.Add("SummaryStatsReportData", reportData.allSummaryStats != reportData2.allSummaryStats);
      compareDataDict.Add("gridReportData", reportData.allGridEntireRow != reportData2.allGridEntireRow);
      bool a = reportData.allSummaryStats != reportData2.allSummaryStats;
      bool b = reportData.allGridEntireRow != reportData2.allGridEntireRow;
      _output.WriteLine("%%%%%%  compare data results:  allSummaryStats= " + a + ", allGridEntireRow= " + b);

      for (int y = 0; y < 2; y++)                          // validate data from the first 2 rows of each sub-report (grid) captured
      {
        var dataGrid = reportData2.allGridEntireRow[y];           // Searches By Company
        var dataGrid1 = reportData2.allGridEntireRow[y + 20];     // Searches By Items

        bool dataResultGrid = isRowValid(dataGrid);
        _output.WriteLine("%%% reportData2  allGridEntireRow  row# " + y + "   data= " + dataGrid );
        _output.WriteLine("%%%   Table2 - EntireRow  row# " + y + "   data= " + dataGrid1);
      }

        return a && b;
    }

    public bool isDataValid(string data)
    {
      Regex rx = new Regex(@"^[$a-zA-Z0-9\,.]+$");         // valid data includes: numbers, letters, comma, period, $ sign only
      return rx.IsMatch(data);
    }

    public bool isRowValid(string data)
    {
      Regex rx = new Regex(@"[$a-zA-Z0-9\s\,.]+$");         // valid data includes: numbers, letters, white space, comma, period, $ sign only
      bool rxDataFormat = rx.IsMatch(data);
      string pattern = "[0-1]?[0-9]/[0-9]{2}/[0-9]{4}";     // verify a date string with format: dd/mm/yyyy  in the row of data
      bool rxContainsDateString = Regex.IsMatch(data, pattern);
      return rxDataFormat && rxContainsDateString;

    }
  }
}
