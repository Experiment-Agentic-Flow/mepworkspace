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
  public class UnitsComboBoxPage : BasePageModel
  {
    public UnitsComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byUnitComboInputs = By.CssSelector("input[id*='unit' i]");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _unitSuggestions => WebDriver.FindElements(By.CssSelector("li[id*='Suggestion']"));
    private IReadOnlyCollection<IWebElement> _unitComboInputs => WebDriver.FindElements(_byUnitComboInputs);

    public void ClickUnitComboInput(int unitComboIndex) => ActionsHelper.ClickByIndex(_unitComboInputs, unitComboIndex);

    public void SelectAUnit(int unitComboIndex, string unitName)
    {
      ActionsHelper.ClearAndSendKeys(_unitComboInputs.ElementAt(unitComboIndex), unitName);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
    }

    public string GetUnitByIndex(int index) => ActionsHelper.ReturnText(_unitComboInputs.ElementAt(0), _byUnitComboInputs);
  }
}
