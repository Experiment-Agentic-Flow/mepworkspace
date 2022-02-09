using hcui_e2e.Hooks;
using MEP.automation.authentication.Helper;
using MEP.automation.authentication.Pages;
using MEP.automation.company.Helper;
using MEP.automation.project.Helper;
using OpenQA.Selenium;
using Shouldly;
using System;
using TechTalk.SpecFlow;
using Xunit;
using CompanyData = hcui_e2e.TestData.Company;

namespace hcui_e2e.Steps.Logon
{
  [Binding]
    public sealed class LogonFeatureSteps
    {
    private readonly IWebDriver _webDriverUSMech;
    private readonly IWebDriver _webDriverCAMech;
    private readonly IWebDriver _webDriverUSElec;
    private readonly IWebDriver _webDriverCAElec;
    private readonly IWebDriver _webDriverUKMech;
    private readonly IWebDriver _webDriverCHMech;
    private readonly IWebDriver _webDriverUKElec;
    private readonly IWebDriver _webDriverCHElec;

    private readonly CompanyHelper _companyHelper;
    private readonly ProjectHelper _projectHelper;
    private readonly UserSettingsPage _userSettingsPage;
    private readonly UserSettingsHelper _userSettingsHelper;
    private readonly LogonHelper _logonHelper;
    private string tag;
    private string companyName;
    public LogonFeatureSteps(Hooks1 hook1)
    {
      tag = hook1._featureContext.FeatureInfo.Tags[0].ToString();

      switch (tag)
      {
        case "CAMech":
          _webDriverCAMech = Hooks1.WebDriverCAMech;
          _companyHelper = new CompanyHelper(_webDriverCAMech);
          _projectHelper = new ProjectHelper(_webDriverCAMech);
          _userSettingsPage = new UserSettingsPage(_webDriverCAMech);
          _userSettingsHelper = new UserSettingsHelper(_webDriverCAMech);
          _logonHelper = new LogonHelper(_webDriverCAMech);
          companyName = CompanyData.CanadaMechanical;
          break;
        case "CAElec":
          _webDriverCAElec = Hooks1.WebDriverCAElec;
          _companyHelper = new CompanyHelper(_webDriverCAElec);
          _projectHelper = new ProjectHelper(_webDriverCAElec);
          _userSettingsPage = new UserSettingsPage(_webDriverCAElec);
          _userSettingsHelper = new UserSettingsHelper(_webDriverCAElec);
          _logonHelper = new LogonHelper(_webDriverCAElec);
          companyName = CompanyData.CanadaElectric;
          break;
        case "USMech":
          _webDriverUSMech = Hooks1.WebDriverUSMech;
          _companyHelper = new CompanyHelper(_webDriverUSMech);
          _projectHelper = new ProjectHelper(_webDriverUSMech);
          _userSettingsPage = new UserSettingsPage(_webDriverUSMech);
          _userSettingsHelper = new UserSettingsHelper(_webDriverUSMech);
          _logonHelper = new LogonHelper(_webDriverUSMech);
          companyName = CompanyData.USMechanical;
          break;
        case "USElec":
          _webDriverUSElec = Hooks1.WebDriverUSElec;
          _companyHelper = new CompanyHelper(_webDriverUSElec);
          _projectHelper = new ProjectHelper(_webDriverUSElec);
          _userSettingsPage = new UserSettingsPage(_webDriverUSElec);
          _userSettingsHelper = new UserSettingsHelper(_webDriverUSElec);
          _logonHelper = new LogonHelper(_webDriverUSElec);
          companyName = CompanyData.USElectric;
          break;
        case "CHMech":
          _webDriverCHMech = Hooks1.WebDriverCHMech;
          _companyHelper = new CompanyHelper(_webDriverCHMech);
          _projectHelper = new ProjectHelper(_webDriverCHMech);
          _userSettingsPage = new UserSettingsPage(_webDriverCHMech);
          _userSettingsHelper = new UserSettingsHelper(_webDriverCHMech);
          _logonHelper = new LogonHelper(_webDriverCHMech);
          companyName = CompanyData.SwissMechanical;
          break;
        case "CHElec":
          _webDriverCHElec = Hooks1.WebDriverCHElec;
          _companyHelper = new CompanyHelper(_webDriverCHElec);
          _projectHelper = new ProjectHelper(_webDriverCHElec);
          _userSettingsPage = new UserSettingsPage(_webDriverCHElec);
          _userSettingsHelper = new UserSettingsHelper(_webDriverCHElec);
          _logonHelper = new LogonHelper(_webDriverCHElec);
          companyName = CompanyData.SwissElectric;
          break;
        case "UKMech":
          _webDriverUKMech = Hooks1.WebDriverUKMech;
          _companyHelper = new CompanyHelper(_webDriverUKMech);
          _projectHelper = new ProjectHelper(_webDriverUKMech);
          _userSettingsPage = new UserSettingsPage(_webDriverUKMech);
          _userSettingsHelper = new UserSettingsHelper(_webDriverUKMech);
          _logonHelper = new LogonHelper(_webDriverUKMech);
          companyName = CompanyData.UKMechanical;
          break;
        case "UKElec":
          _webDriverUKElec = Hooks1.WebDriverUKElec;
          _companyHelper = new CompanyHelper(_webDriverUKElec);
          _projectHelper = new ProjectHelper(_webDriverUKElec);
          _userSettingsPage = new UserSettingsPage(_webDriverUKElec);
          _userSettingsHelper = new UserSettingsHelper(_webDriverUKElec);
          _logonHelper = new LogonHelper(_webDriverUKElec);
          companyName = CompanyData.UKElectric;
          break;
        default:
          break;
      }
    }

    [When(@"Estimator choose company and click continue button")]
     public void WhenEstimatorChooseCompanyAndClickContinueButton()
     {
        //_companyHelper.SelectCompany(companyName);
     }
        
    [Then(@"Estimator is redirected to projects page")]
    public void ThenEstimatorIsRedirectedToProjectsPage()
    {
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe("https://dev-hcui.trimbleplatform.ninja/projects");
    }

    [Given(@"Estimator click on user setting icon")]
    public void GivenEstimatorClickOnUserSettingIcon()
    {
      _userSettingsPage.ClickUserSettings();
    }

    [When(@"Estimator click cancel in prompt dialog")]
    public void WhenEstimatorClickCancelInPromptDialog()
    {
      _userSettingsHelper.ClickCancelInSignoutPrompt();
    }

    [Then(@"Estimator remains in projects page")]
    public void ThenEstimatorRemainsInProjectsPage()
    {
      string URL = _projectHelper.GetUrl();
      URL.ShouldBe("https://dev-hcui.trimbleplatform.ninja/projects");
    }

    [When(@"Estimator click signout in prompt dialog")]
    public void WhenEstimatorClickSignoutInPromptDialog()
    {
      _userSettingsHelper.ClickSignOutInSignoutPrompt();
    }

    [Then(@"Estimator is redirected to login page")]
    public void ThenEstimatorIsRedirectedToLoginPage()
    {
      string URL = _logonHelper.GetUrl();
      URL.Contains("https://stage.id.trimblecloud.com/");
    }

  }
}
