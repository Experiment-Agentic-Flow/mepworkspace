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
  public class FormulaCardPage : BasePageModel
  {
    private Formula _formula;
    public FormulaCardPage(WebDriverManager webDriverManager, Formula formula) : base(webDriverManager)
    {
      _formula = formula;
    }

    private By _byFormulaUnitComboInputs = By.CssSelector("input[id*='formula-comboInput']");
    private By _byFormulaDefinitionInputField = By.CssSelector("textarea[id='formulaFieldControlTextarea']");
    private By _byFormulaDefinitionErrorText = By.CssSelector("textarea[id='errorFieldControlTextarea']");

    private IWebElement _formulaDefinitionErrorText => WebDriver.FindElement(_byFormulaDefinitionErrorText);
    private IWebElement _formulaUnitComboInputs => WebDriver.FindElement(_byFormulaUnitComboInputs);
    private IWebElement _formulaDefinitionInputField => WebDriver.FindElement(_byFormulaDefinitionInputField);

    public void ClickFormulaUnitComboInput() => ActionsHelper.Click(_formulaUnitComboInputs);
    public void WaitUntilFormulaDefinitionIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFormulaDefinitionInputField);
    public void WaitUntilFormulaDefinitionError() => WaitHelper.WaitUntilElementIsVisible(_byFormulaDefinitionErrorText);
    public void SelectAFormulaUnit(string unitName)
    {
      ActionsHelper.ClearAndSendKeys(_formulaUnitComboInputs, unitName);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
      _formula.FormulaUnit = GetFormulaUnit();
    }
    public string GetFormulaUnit() => ActionsHelper.ReturnAttributeValue(_formulaUnitComboInputs, _byFormulaUnitComboInputs, "title");
    public void DefineTheFormula(string formulaDefinition)
    {
      ActionsHelper.SendKeys(_formulaDefinitionInputField, formulaDefinition);
      ActionsHelper.HitTabKey();
      Thread.Sleep(1000);
      _formula.FormulaDefinition = GetFormulaDefinition();
    }
    public string GetFormulaDefinition() => ActionsHelper.ReturnAttributeValue(_formulaDefinitionInputField, _byFormulaDefinitionInputField, "value");
    public string GetFormulaDefinitionError() => ActionsHelper.ReturnAttributeValue(_formulaDefinitionErrorText, _byFormulaDefinitionErrorText, "value");

  }
}
