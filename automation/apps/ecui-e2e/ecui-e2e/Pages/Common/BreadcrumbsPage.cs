using MEP.automation.core;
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
    public string GetTextFrom1stBreadcrumb() => ActionsHelper.ReturnText(_byBreadcrumbCLName);
    public void ClickBreadcrumbAt0thPosition() => ActionsHelper.Click(_byBreadcrumb0);
  }
}
