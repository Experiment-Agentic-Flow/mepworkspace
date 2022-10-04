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

    private By _byFormulaUnitComboInput = By.CssSelector("input[id*='formula-comboInput']");
    private By _byFormulaDefinitionInputField = By.CssSelector("textarea[id='formulaFieldControlTextarea']");
    private By _byFormulaDefinitionErrorText = By.CssSelector("textarea[id='errorFieldControlTextarea']");

    private IWebElement _formulaDefinitionErrorText => WebDriver.FindElement(_byFormulaDefinitionErrorText);
    private IWebElement _formulaUnitComboInput => WebDriver.FindElement(_byFormulaUnitComboInput);
    private IWebElement _formulaDefinitionInputField => WebDriver.FindElement(_byFormulaDefinitionInputField);

    public void ClickFormulaUnitComboInput() => ActionsHelper.Click(_formulaUnitComboInput);
    public void WaitUntilFormulaDefinitionError() => WaitHelper.WaitUntilElementIsVisible(_byFormulaDefinitionErrorText);
    public void SelectAFormulaUnit(string unitName)
    {
      _formula.FormulaUnit = unitName;
      ActionsHelper.ClearAndSendKeys(_formulaUnitComboInput, unitName);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
    }
    public string GetFormulaUnit() => ActionsHelper.ReturnAttributeValue(_formulaUnitComboInput, _byFormulaUnitComboInput, "title");
    public void DefineTheFormula(string formulaDefinition)
    {
      _formula.FormulaDefinition = formulaDefinition;
      ActionsHelper.ClearAndSendKeys(_formulaDefinitionInputField, formulaDefinition);
    }
    public string GetFormulaDefinition() => ActionsHelper.ReturnAttributeValue(_formulaDefinitionInputField, _byFormulaDefinitionInputField, "value");
    public string GetFormulaDefinitionError() => ActionsHelper.ReturnAttributeValue(_formulaDefinitionErrorText, _byFormulaDefinitionErrorText, "value");

  }
}
