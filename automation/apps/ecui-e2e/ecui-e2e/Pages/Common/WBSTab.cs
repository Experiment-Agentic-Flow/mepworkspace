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

    private By _byWBSEmptyState = By.CssSelector("div[id*='-nowbstypes']");
    private By _byWBSTabHeader = By.CssSelector("div[id*='-tab2'][class*='tab-header']");

    #endregion // By Locators

    #region // Methods

    public void ClickWBSTabHeader() => ActionsHelper.Click(_byWBSTabHeader);

    public void ClickWBSTypeDropdown(string wbsHierarchyName, int wbsTypeDropDownIndex)
    {
      var byWBSTypeDropDowns = By.XPath(String.Format("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'{0}')]//ancestor::div[contains(@id,'hierwbsType')]//child::input[@class='wbs-cell']", wbsHierarchyName));
      ActionsHelper.Click(byWBSTypeDropDowns, wbsTypeDropDownIndex);
    }

    public List<string> GetSelectedWBSHierarchy(string wbsHierarchyName)
    {
      var byWBSTypeDropDowns = By.XPath(String.Format("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'{0}')]//ancestor::div[contains(@id,'hierwbsType')]//child::input[@class='wbs-cell']", wbsHierarchyName));
      return ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(byWBSTypeDropDowns, "title");
    }

    public bool IsWBSHierarchyAdded() => ActionsHelper.IsElementDisplayed(_byWBSEmptyState);

    #endregion // Methods
  }
}
