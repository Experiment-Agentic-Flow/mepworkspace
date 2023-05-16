using analyticsPortal_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [Binding]
  public class LoadingReportsPageSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    string testRole;
    List<bool> reportLoaded;
    private WaitHelper _waitHelper;

    public LoadingReportsPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _dataHelper = new DataHelper(output);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _output = output;
      testRole = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      reportLoaded = new List<bool>();
    }

    [When(@"User visits all report tabs on Reports page")]      
    public void WhenUserVisitsAllReportTabsOnReportsPage()
    {
      if (!_webDriverManager.WebDriver.Url.Contains("reports")) _modusNavHelper.NavigateToPage("ReportsMFG");
      VisitAllReportTabs();
    }

    [Then(@"Assert all expected tabs are displayed")]
    public void ThenAssertAllExpectedTabsAreDisplayed()
    {
      foreach (bool prime in reportLoaded)
      {
        _output.WriteLine("--value= " + prime);        // Assert on the variable holding validation results from each report
        Assert.True(prime);
      }
    }

    public void VisitAllReportTabs()
    {
      List<string> allTabNames = _dataHelper.GetReportsData(testRole);
      reportLoaded.Add(_modusNavHelper.VerifyTabLoaded(allTabNames[0]));

      for (int a = 1; a < allTabNames.Count(); a++)
      {
        string tabname = allTabNames[a];
        if (testRole == "ManufacturerBasic") _modusNavHelper.NavigateToReportsTab(tabname, testRole);
        else _modusNavHelper.ClickReportTab(tabname);
        reportLoaded.Add(_modusNavHelper.VerifyTabLoaded(tabname));
      }
    }

  }
}
