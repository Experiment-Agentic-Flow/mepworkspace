using MEP.automation.core;
using MEP.automation.core.Pages;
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
    private IWebElement _newTablebutton => WebDriver.FindElement(By.Id("system-new-tableButton"));
    private IWebElement _workBreakdownStructuresOption => WebDriver.FindElement(By.Id("bsdropdown-noroute-item-Work Breakdown Structures (WBS)"));

    public void ClickNewTableButton() => ActionsHelper.Click(_newTablebutton);

    public void ClickWorkBreakDownStructuresOption() => ActionsHelper.Click(_workBreakdownStructuresOption);

    public void OpenWBSCreationWizard()
    {
      ClickNewTableButton();
      ClickWorkBreakDownStructuresOption();
    }
  }
}
