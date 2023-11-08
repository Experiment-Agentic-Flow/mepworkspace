using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class BreadcrumbsPage : BasePageModel
  {
    public BreadcrumbsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byBreadcrumb0 = By.Id("bcrumb0");
    private By _byBreadcrumbCLName = By.Id("bcrumb1");
    #endregion // By Locators

    #region // Methods

    public void ClickBreadcrumbAt0thPosition() => ActionsHelper.Click(_byBreadcrumb0);

    public string GetTextFrom1stBreadcrumb() => ActionsHelper.ReturnText(_byBreadcrumbCLName);
    #endregion // Methods
  }
}
