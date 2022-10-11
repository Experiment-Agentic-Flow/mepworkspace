using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class SystemLevelTablesMenuPage : BasePageModel
  {
    public SystemLevelTablesMenuPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byExpandCollapseIcon = By.Id("grid-icon-button");

    // IWebElement elements
    private IWebElement _newTablebutton => WebDriver.FindElement(By.Id("system-new-tableButton"));
    private IWebElement _workBreakdownStructuresOption => WebDriver.FindElement(By.Id("bsdropdown-noroute-item-Work Breakdown Structures (WBS)"));

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> _expandCollapseIcon => WebDriver.FindElements(By.Id("grid-icon-button"));
    private IReadOnlyCollection<IWebElement> _wbsRows => WebDriver.FindElements(By.CssSelector("div[class*='system-table-row']"));

    // Methods

    public void ClickNewTableButton() => ActionsHelper.Click(_newTablebutton);

    public void ClickWorkBreakDownStructuresOption() => ActionsHelper.Click(_workBreakdownStructuresOption);

    public void GoToWBSCreationWizardFromLibrariesPage()
    {
      ClickNewTableButton();
      ClickWorkBreakDownStructuresOption();
    }

    public void ExpandWBSMenu()
    {
      string result = ActionsHelper.ReturnAttributeValue(_expandCollapseIcon.ElementAt(1), _byExpandCollapseIcon, "class");
      if (result == "ticons ticons-chevron_right")
      {
        ActionsHelper.ClickByIndex(_expandCollapseIcon, 1);
      }
    }

    public int GetCountOfSystemWBSes()
    {
      return _wbsRows.Count;
    }

    public void ClickWBSRecordByIndex(int index)
    {
      ActionsHelper.ClickByIndex(_wbsRows, index);
    }
  }
}
