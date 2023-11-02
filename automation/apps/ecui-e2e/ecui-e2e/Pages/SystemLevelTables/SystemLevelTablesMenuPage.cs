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
    private By _byWbsRows = By.CssSelector("div[class*='system-table-row']");
    private By _byNewTablebutton => By.Id("system-new-tableButton");
    private By _byWorkBreakdownStructuresOption = By.Id("bsdropdown-noroute-item-Work Breakdown Structures (WBS)");


    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> _expandCollapseIcon => WebDriver.FindElements(By.Id("grid-icon-button"));
    // private IReadOnlyCollection<IWebElement> _wbsRows => WebDriver.FindElements(By.CssSelector("div[class*='system-table-row']"));

    // Methods

    public void ClickNewTableButton() => ActionsHelper.Click(_byNewTablebutton);

    public void ClickWorkBreakDownStructuresOption() => ActionsHelper.Click(_byWorkBreakdownStructuresOption));

    public void GoToWBSCreationWizardFromLibrariesPage()
    {
      ClickNewTableButton();
      ClickWorkBreakDownStructuresOption();
    }

    public void ExpandWBSMenu()
    {
      string result = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byExpandCollapseIcon, "class").First();
      if (result == "ticons ticons-chevron_right")
      {
        ActionsHelper.Click(_byExpandCollapseIcon, 1);
      }
    }

    public int GetCountOfSystemWBSes()
    {
      return ActionsHelper.ReturnCount(_byWbsRows);
    }

    public void ClickWBSRecordByIndex(int index)
    {
      ActionsHelper.Click(_byWbsRows, index);
    }
  }
}
