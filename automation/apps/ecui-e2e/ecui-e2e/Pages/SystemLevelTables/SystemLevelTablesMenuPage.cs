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

    private IReadOnlyCollection<IWebElement> _expandCollapseIcon => WebDriver.FindElements(By.Id("grid-icon-button"));
    private IWebElement _costTypeTableExpandCollapseIcon => _expandCollapseIcon.ElementAt(0);
    private IWebElement _costTypeTableSubMenu => WebDriver.FindElement(By.Id("table-name-cost"));

    // Methods

    public void WaitUntilCostTypeTableExpandCollapseIsVisible() => ActionsHelper.IsElementInvisible((By)_costTypeTableExpandCollapseIcon);
    public void ClickCostTypeTableExpandCollapseIcon() => ActionsHelper.Click(_costTypeTableExpandCollapseIcon);
    public void ClickCostTypeTableSubMenu() => ActionsHelper.Click(_costTypeTableSubMenu);
  }
}
