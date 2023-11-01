using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class WBSTab : BasePageModel
  {
    public WBSTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byWBSTabHeader = By.CssSelector("div[id*='-tab2'][class*='tab-header']");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _wbsHierarchyLabels => WebDriver.FindElements(By.ClassName("hierarchy-name"));

    // IWebElement elements

    private IWebElement _wbsEmptyState => WebDriver.FindElement(By.CssSelector("div[id*='-nowbstypes']"));

    // Methods

    public void ClickWBSTabHeader() => ActionsHelper.Click(_byWBSTabHeader);

    public bool IsWBSHierarchyAdded() => _wbsEmptyState.Displayed;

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
  }
}
