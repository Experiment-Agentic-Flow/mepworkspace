using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class ApplicationHeaderPage : BasePageModel
  {
    public ApplicationHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byHeaderTitle = By.CssSelector("div[id='estimateNameId'] div div div div[id='title-header-text']");
    private By _byBreadcrumb = By.Id("bcrumb1");

    private IWebElement _headerTitle => WebDriver.FindElement(_byHeaderTitle);
    private IWebElement _headerBreadcrumb => WebDriver.FindElement(_byBreadcrumb);

    public string GetBreadCrumbName() => ActionsHelper.ReturnText(_headerBreadcrumb, _byBreadcrumb);
    public string GetHeaderTitle() => ActionsHelper.ReturnText(_headerTitle, _byHeaderTitle);
  }
}
