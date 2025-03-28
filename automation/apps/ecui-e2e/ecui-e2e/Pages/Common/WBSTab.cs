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
    private By _byWbsMajorSectio = By.Id("wbscf56a56c-de4f-4a6e-bf7f-f3372a769f68");
    private By _byWbsMinorSection = By.Id("wbs4e3f328a-f699-45b6-9e50-a66bbbcc8fe6");
    private By _bywbsDropdownTrigger = By.CssSelector("div.wbs-combo-inner");

    #endregion // By Locators

    #region // Methods

    public void ClickWBSTabHeader() => ActionsHelper.Click(_byWBSTabHeader);
    public void ClickWbsDivision() => ActionsHelper.Click(_byWbsDivision);
    public void ClickWbsMajorSection() => ActionsHelper.Click(_byWbsMajorSectio);
    public void ClickWbsMinorSection() => ActionsHelper.Click(_byWbsMinorSection);
    public void ClickWbsDropdownTrigger() => ActionsHelper.Click(_bywbsDropdownTrigger);

    public void SelectWbsDivision()
    {
      ClickWbsDropdownTrigger();
      //By inputLocator = By.CssSelector("[class='wbs-droplist-container']");
      ActionsHelper.Click(_byWbsDivision, index: 0);
    }
    #endregion // Methods
  }
}
