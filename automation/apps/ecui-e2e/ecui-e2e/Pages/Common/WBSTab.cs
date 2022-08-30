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
  public class WBSTab : BasePageModel
  {
    public WBSTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _wbsHierarchyLabels => WebDriver.FindElements(By.ClassName("hierarchy-name"));

    // IWebElement elements

    private IWebElement _wbsTabHeader => WebDriver.FindElement(By.CssSelector("div[id*='-tab2'][class*='tab-header']"));
    private IWebElement _wbsEmptyState => WebDriver.FindElement(By.CssSelector("div[id*='-nowbstypes']"));

    // Methods

    public void ClickWBSTabHeader() => ActionsHelper.Click(_wbsTabHeader);

    public bool IsWBSHierarchyAdded() => _wbsEmptyState.Displayed;

    public void ClickWBSTypeDropdown(string wbsHierarchyName, int wbsTypeDropDownIndex)
    {
      var byWBSTypeDropDowns = By.XPath(String.Format("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'{0}')]//ancestor::div[contains(@id,'hierwbsType')]//child::input[@class='wbs-cell']", wbsHierarchyName));
      WaitHelper.WaitUntilElementIsVisible(byWBSTypeDropDowns); 
      var wbsTypeDropDowns = WebDriver.FindElements(byWBSTypeDropDowns);
      ActionsHelper.Click(wbsTypeDropDowns.ElementAt(wbsTypeDropDownIndex));
    }

    public List<string> GetSelectedWBSHierarchy(string wbsHierarchyName)
    {
      var byWBSTypeDropDowns = By.XPath(String.Format("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'{0}')]//ancestor::div[contains(@id,'hierwbsType')]//child::input[@class='wbs-cell']", wbsHierarchyName));
      var wbsTypeDropDowns = WebDriver.FindElements(byWBSTypeDropDowns);
      return ActionsHelper.ReturnAttributeValues(wbsTypeDropDowns, byWBSTypeDropDowns, "title");
    }
  }
}
