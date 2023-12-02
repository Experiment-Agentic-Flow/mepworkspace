using analyticsPortal_e2e.Helper;
using MEP.automation.core;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [Binding]
  public class LoadingReportsPageSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private readonly CANavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private CALoginHelper _caLoginHelper;
    string testRole;
    List<bool> reportLoaded;

    public LoadingReportsPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _dataHelper = new DataHelper(output);
      _scenarioContext = scenarioContext;
      _modusNavHelper = new CANavHelper(_webDriverManager, scenarioContext, output);
      _caLoginHelper = new CALoginHelper(_webDriverManager);
      _output = output;
      testRole = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      reportLoaded = new List<bool>();
    }

    [When(@"User visits all report tabs on Reports page")]      
    public void WhenUserVisitsAllReportTabsOnReportsPage()
    {
      VisitAllReportTabs();
    }

    public void VisitAllReportTabs()
    {
      List<string> allReportNames = _dataHelper.GetReportsData(testRole);
      List<string> allReportUrls = _dataHelper.GetReportsData(testRole + "Urls");
      string url = _webDriverManager.WebDriver.Url;

      if (!url.Contains("reports"))                                          // Start of test:  not on Reports page
      {
        _modusNavHelper.NavigateToPage("ReportsMFG");
      }
      else if (!url.Contains(allReportUrls[0]))                              // Start of test:  on Reports page, not on correct tab
      {
        _modusNavHelper.ClickReportTab(allReportNames[0]);
        _caLoginHelper.WaitForPageToRefresh();
      }
      else
      {
        if (_scenarioContext.Get<int>("Sequence") < 4) _caLoginHelper.WaitForPageToRefresh();   // Dont refresh if on first test
      }
      reportLoaded.Add(_modusNavHelper.VerifyTabLoaded(allReportNames[0]));

      for (int a = 1; a < allReportNames.Count(); a++)
      {
        string tabname = allReportNames[a];
        if (testRole == "ManufacturerBasic") _modusNavHelper.NavigateToReportsTab(tabname, testRole);
        else _modusNavHelper.ClickReportTab(tabname);
        reportLoaded.Add(_modusNavHelper.VerifyTabLoaded(tabname));
      }

      for (int b= 0; b< reportLoaded.Count(); b++)
      {
        _output.WriteLine(" --- Reportname: {0}, result: {1}", allReportNames[b], reportLoaded[b].ToString());
      }
    }
  }
}
