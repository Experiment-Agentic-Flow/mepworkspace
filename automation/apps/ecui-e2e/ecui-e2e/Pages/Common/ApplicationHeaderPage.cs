using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class ApplicationHeaderPage : BasePageModel
  {
    public ApplicationHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byHeaderTitle = By.CssSelector("div[id='title-header-text']");

    #endregion // By Locators

    #region // Methods

    public string GetHeaderTitle() => ActionsHelper.ReturnText(_byHeaderTitle);

    public bool HasHeaderTitle() => ActionsHelper.IsElementVisible(_byHeaderTitle);

    #endregion // Methods
  }
}
