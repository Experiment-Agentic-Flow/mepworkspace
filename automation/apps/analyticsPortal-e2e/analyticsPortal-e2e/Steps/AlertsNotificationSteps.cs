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
  [Binding]
  public class AlertsNotificationSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ModusNavHelper _modusNavHelper;
    private readonly AlertsHelper _alertsHelper;
    private AlertsPage _alertsPage;
    private List<string> summaryPageSettings;
    private WaitHelper _waitHelper;

    public AlertsNotificationSteps(WebDriverManager webDriverManager, ScenarioContext scenarioContext, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _alertsPage = new AlertsPage(_webDriverManager);
      _modusNavHelper = new ModusNavHelper(_webDriverManager, output);
      _alertsHelper = new AlertsHelper(_webDriverManager, output);
      _output = output;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [When(@"User starts a new ItemSearch Daily Alert")]
    public void WhenUserStartsANewItemSearchDailyAlert()
    {
      _modusNavHelper.NavigateToPage("AlertsMFG");
      _alertsPage.ClickAddNewButton();
      summaryPageSettings = _alertsHelper.AddNewAlertSearch("DailyDefaultAll", "Daily");
    }

    [Then(@"Assert the summary details for the new Alert")]
    public void ThenAssertTheSummaryDetailsForTheNewAlert()
    {
      _waitHelper.PowerNap("large");
      List<bool> dataValidations = _alertsHelper.SummaryPageValidations(summaryPageSettings, "DailyDefaultAll");

      foreach (bool prime in dataValidations)
      {
        _output.WriteLine("--value= " + prime);      // verify UI matches to expected values from JSON data file
        Assert.True(prime);
      }

       _alertsHelper.SubmitAlert();
      _output.WriteLine("--new Alert created.");
    }  

  }
}
