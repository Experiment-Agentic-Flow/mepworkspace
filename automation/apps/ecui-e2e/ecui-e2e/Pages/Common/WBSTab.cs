using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class WBSTab : BasePageModel
  {
    public WBSTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators
    private By _byWBSTabHeader = By.CssSelector("div[id*='-tab2'][class*='tab-header']");
    private By _byWbsDivision = By.Id("droplistitem2f434405-19fa-4841-b6ce-5372a97d260c_1");
    private By _bywbsDropdownTrigger = By.CssSelector("div.wbs-combo-inner");

    #endregion // By Locators

    #region // Methods
    public void ClickWBSTabHeader() => ActionsHelper.Click(_byWBSTabHeader);
    public void SelectWbsDivision()
    {
      ActionsHelper.Click(_bywbsDropdownTrigger);
      ActionsHelper.Click(_byWbsDivision, index: 0);
    }
    #endregion // Methods
  }
}
