using MEP.automation.core;
// using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class BreadcrumbsPage : BasePageModel
  {
    public BreadcrumbsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byBreadcrumbCLName = By.Id("bcrumb1");
    private By _byBreadcrumb0 = By.Id("bcrumb0");

    private IWebElement _breadcrumbCLName => WebDriver.FindElement(_byBreadcrumbCLName);
    private IWebElement _breadcrumb0 => WebDriver.FindElement(_byBreadcrumb0);
    public string GetTextFrom1stBreadcrumb() => ActionsHelper.ReturnText(_breadcrumbCLName, _byBreadcrumbCLName);
    public void Click0thBreadcrumb() => _breadcrumb0.Click();
  }
}
