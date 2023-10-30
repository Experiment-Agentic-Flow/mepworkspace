using ecui_e2e.Helper.SystemLevelTables;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class UnitsComboBoxPage : BasePageModel
  {
    public UnitsComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byUnitComboInputs = By.CssSelector("input[id*='unit' i]");

    public void ClickUnitComboInput(int unitComboIndex) => ActionsHelper.Click(_byUnitComboInputs, unitComboIndex);

    public void SelectAUnit(int unitComboIndex, string unitName)
    {
      ActionsHelper.Click(_byUnitComboInputs);
      ActionsHelper.Clear(_byUnitComboInputs);
      ActionsHelper.SendKeys(_byUnitComboInputs, unitName);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    public string GetUnitByIndex(int index) => ActionsHelper.ReturnText(_byUnitComboInputs, index);
  }
}
