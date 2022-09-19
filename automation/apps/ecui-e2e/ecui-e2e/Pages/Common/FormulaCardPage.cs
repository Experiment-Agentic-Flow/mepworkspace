using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class FormulaCardPage : BasePageModel
  {
    public FormulaCardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaUnitComboInputs = By.CssSelector("input[id*='formula-comboInput']");
    private By _byFormulaDefinitionInputField = By.CssSelector("textarea[id='formulaFieldControlTextarea']");


    // IReadOnlyCollection<IWebElement> elements
    private IWebElement _formulaUnitComboInputs => WebDriver.FindElement(_byFormulaUnitComboInputs);
    private IWebElement _formulaDefinitionInputField => WebDriver.FindElement(_byFormulaDefinitionInputField);

    public void ClickFormulaUnitComboInput() => ActionsHelper.Click(_formulaUnitComboInputs);

    public void SelectAFormulaUnit(string unitName)
    {
      ActionsHelper.ClearAndSendKeys(_formulaUnitComboInputs, unitName);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
    }
    public string GetFormulaUnitByIndex() => ActionsHelper.ReturnText(_formulaUnitComboInputs, _byFormulaUnitComboInputs);
    public void AddAFormulaDefinition(string name) => ActionsHelper.SendKeys(_formulaDefinitionInputField, name);

  }
}
