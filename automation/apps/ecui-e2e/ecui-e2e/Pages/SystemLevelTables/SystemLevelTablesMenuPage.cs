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
    private IWebElement _newTableDropDownListItems => WebDriver.FindElement(By.CssSelector("ul[id='system-new-tableList'] li a"));

    public void ClickNewTableButton() => ActionsHelper.Click(_newTablebutton);

    public void ClickNewTableDropDownListItems() => ActionsHelper.Click(_newTableDropDownListItems);
  }
}
