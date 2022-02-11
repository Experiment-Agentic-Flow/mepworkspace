using MEP.automation.company.Pages;
using OpenQA.Selenium;
using System;
using System.Threading;

namespace MEP.automation.company.Helper
{
  public class CompanyHelper
  {
    private readonly CompanyPage _companyPage;
    private IWebDriver Driver { get; }

    public CompanyHelper(IWebDriver webDriver)
    {
      Driver = webDriver;
      _companyPage = new CompanyPage(webDriver);
    }

    public void SelectCompany(string company)
    {
      Driver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(90);
      Thread.Sleep(1000);
      _companyPage.ClickCustomerDropdownArrow();
      _companyPage.SelectCompany(company);
      _companyPage.ClickContinueButton();
      Thread.Sleep(10000);
    }

  }
}
