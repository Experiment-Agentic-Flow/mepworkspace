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
    public Formula Formula;
    public FormulaCardPage(WebDriverManager webDriverManager, Formula formula) : base(webDriverManager)
    {
      Formula = formula;
    }

    private By _byFormulaUnitComboInput = By.CssSelector("input[id*='formula-comboInput']");
    private By _byFormulaDefinitionInputField = By.CssSelector("textarea[id='formulaFieldControlTextarea']");
    private By _byFormulaDefinitionErrorText = By.CssSelector("textarea[id='errorFieldControlTextarea']");

    public void ClickFormulaUnitComboInput() => ActionsHelper.Click(_byFormulaUnitComboInput);
    public void SelectAFormulaUnit(string unitName)
    {
      Formula.FormulaUnit = unitName;
      ActionsHelper.Click(_byFormulaUnitComboInput);
      ActionsHelper.Clear(_byFormulaUnitComboInput);
      ActionsHelper.SendKeys(_byFormulaUnitComboInput, Formula.FormulaUnit);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }
    public string GetFormulaUnit() => ActionsHelper.ReturnAttributeValue(_byFormulaUnitComboInput, "title");
    public void DefineTheFormula(string formulaDefinition)
    {
      Formula.FormulaDefinition = formulaDefinition;
      ActionsHelper.Click(_byFormulaDefinitionInputField);
      ActionsHelper.Clear(_byFormulaDefinitionInputField);
      ActionsHelper.SendKeys(_byFormulaDefinitionInputField, formulaDefinition);
    }
    public string GetFormulaDefinition() => ActionsHelper.ReturnAttributeValue(_byFormulaDefinitionInputField, "value");
    public string GetFormulaDefinitionError()
    {
      WaitHelper.WaitUntilElementIsVisible(_byFormulaDefinitionErrorText);
      return ActionsHelper.ReturnAttributeValue(_byFormulaDefinitionErrorText, "value");
    }
  }
}
