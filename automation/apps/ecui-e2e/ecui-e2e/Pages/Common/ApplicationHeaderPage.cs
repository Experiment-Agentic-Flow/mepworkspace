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
  public class ApplicationHeaderPage : BasePageModel
  {
    public ApplicationHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byHeaderTitle = By.CssSelector("div[id='title-header-text']");

    private IWebElement _headerTitle => WebDriver.FindElement(_byHeaderTitle);

    public string GetHeaderTitle() => ActionsHelper.ReturnText(_headerTitle, _byHeaderTitle);

    public bool HasHeaderTitle() => ActionsHelper.IsElementVisible(_byHeaderTitle);
  }
}
