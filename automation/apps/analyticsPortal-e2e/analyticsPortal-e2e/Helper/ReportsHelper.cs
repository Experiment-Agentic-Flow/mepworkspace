using analyticsPortal_e2e.Pages;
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

    public ReportsHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _mfgReportsPage = new ManufacturerReportsPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _output = output;
    }

    public IDictionary<string, bool> ValidateItemSearchReport(ReportMatrix reportData, string reportName)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;

      _output.WriteLine(">>>> ValidateItemSearchReport(),  reportName= " + reportName );
      for (int x=0; x < 3; x++)                         // validate the first 3 entries of Summary Statistic data-values captured
      {
        var data = reportData.allSummaryStats[x];
        bool dataResult = isDataValid(data);      
        if (!dataResult) summaryStatsResult = false;   // Result variable initialized to TRUE. Set Result to FALSE on any validation failure
      }

      for (int y=0; y<3; y++)                          // validate the first 3 rows of Grid (report tables) data-values captures
      {
        var dataGrid = reportData.allGridEntireRow[y];           // Searches By Company - data grid
        var dataGrid1 = reportData.allGridEntireRow[y + 20];     // Searches By Items
        var dataGrid2 = reportData.allGridEntireRow[y + 40];     // Searches By Location

        bool dataResultGrid = isDataValid(dataGrid);
        _output.WriteLine("%%%%%%  allGridEntireRow  row# " + y + "   data= " + dataGrid + ", dataResult= " + dataResultGrid);
        bool dataResultGrid1 = isDataValid(dataGrid1);
        bool dataResultGrid2 = isDataValid(dataGrid2);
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

    public bool isDataValid(string abc)
    {
      Regex rx = new Regex(@"[$a-zA-Z0-9\s\,.]+$");         // valid data includes: numbers, letters, white space, comma, period, $ sign only
      return rx.IsMatch(abc);
    }
  }
}
