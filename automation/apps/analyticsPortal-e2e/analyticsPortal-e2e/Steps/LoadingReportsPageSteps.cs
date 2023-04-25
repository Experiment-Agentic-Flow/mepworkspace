using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using iText.Layout.Element;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using Microsoft.Identity.Client;
using System;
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
    private readonly ScenarioContext _scenarioContext;
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly DataHelper _dataHelper;
    private readonly UICommonPage _uICommonPage;
    string testRole;
    string nextPage;
    List<bool> pageLoaded;
    private WaitHelper _waitHelper;

    public LoadingReportsPageSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _output = output;
      testRole = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      pageLoaded = new List<bool>();
    }

    [When(@"User loads the default report on Reports page")]
    public void WhenUserLoadsTheDefaultReportOnReportsPage()
    {
      if (! _webDriverManager.WebDriver.Url.Contains("reports"))
      {
        _modusNavHelper.NavigateToPage("ReportsMFG");
      }
      List<string> allTabNames = _dataHelper.GetReportsData(testRole);
      _scenarioContext.Add("tabName", allTabNames[0]);
      pageLoaded.Add(_modusNavHelper.VerifyTabLoaded(allTabNames[0]));
    }

    [When(@"User visits the next tab on Reports page")]
    public void WhenUserVisitsNextTabOnReportsPage()
    {
      List<string> allTabNames = _dataHelper.GetReportsData(testRole);
      for (int a= 1; a < allTabNames.Count(); a++) 
      {
        string tabname = allTabNames[a];           
        _scenarioContext["tabName"] = tabname;
        if (testRole == "ManufacturerBasic") _modusNavHelper.NavigateToReportsTab(tabname, testRole);
        else if (testRole == "Manufacturer") _modusNavHelper.NavigateToReportsTab(tabname);

        pageLoaded.Add(_modusNavHelper.VerifyTabLoaded(tabname));
      }



    }

    [Then(@"Assert all expected tabs are displayed")]
    public void ThenAssertAllExpectedTabsAreDisplayed()
    {
      foreach (bool prime in pageLoaded)
      {
        _output.WriteLine("--value= " + prime);             // verify 'testRole' has landed on the specified tab
        Assert.True(prime);
      }
    }
  }
}
