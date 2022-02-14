using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.company.Pages
{
    public class CompanyPage
    {
    private readonly IWebDriver _webDriver;

    // Elements on the page
    private IWebElement ContinueButton => _webDriver.FindElement(By.Id("company-submit"));
    private IWebElement CustomerDropdownArrow => _webDriver.FindElement(By.Id("company-select-input"));
    private IReadOnlyCollection<IWebElement> AllCompanies => _webDriver.FindElements(By.ClassName("ng-option-label"));

    public CompanyPage(IWebDriver webDriver)
    {
      _webDriver = webDriver;
    }

    // Methods to access elements on page
    public void ClickContinueButton() => ContinueButton.Click();
    public void ClickCustomerDropdownArrow() => CustomerDropdownArrow.Click();
    public void SelectCompany(string companyName) => AllCompanies.First(x => x.Text == companyName).Click();
  }
}
