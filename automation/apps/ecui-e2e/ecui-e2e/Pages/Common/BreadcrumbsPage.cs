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

    private IWebElement _breadcrumbCLName => WebDriver.FindElement(_byBreadcrumbCLName);

    public string GetTextFrom1stBreadcrumb() => ActionsHelper.ReturnText(_breadcrumbCLName, _byBreadcrumbCLName);
  }
}
