using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.company.Pages
{
  public class CompanyPage : BasePageModel
  {
    private IWebElement _continueButton => WebDriver.FindElement(By.Id("company-submit"));
    private IWebElement _customerDropdownArrow => WebDriver.FindElement(By.Id("company-select-input"));
    private IReadOnlyCollection<IWebElement> _allCompanies => WebDriver.FindElements(By.ClassName("ng-option-label"));
    public CompanyPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickContinueButton() => ActionsHelper.Click(_continueButton);
    public void ClickCustomerDropdownArrow() => ActionsHelper.Click(_customerDropdownArrow);
    public void SelectCompany(string companyName) => ActionsHelper.Click(_allCompanies.First(x => x.Text == companyName));
  }
}
