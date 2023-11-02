using ecui_e2e.Helper.SystemLevelTables;
using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class FormulaCardPage : BasePageModel
  {
    public Formula Formula;

    public FormulaCardPage(WebDriverManager webDriverManager, Formula formula) : base(webDriverManager)
    {
      Formula = formula;
    }

    #region // By Locators

    private By _byFormulaDefinitionErrorText = By.CssSelector("textarea[id='errorFieldControlTextarea']");
    private By _byFormulaDefinitionInputField = By.CssSelector("textarea[id='formulaFieldControlTextarea']");
    private By _byFormulaUnitComboInput = By.CssSelector("input[id*='formula-comboInput']");
    #endregion // By Locators

    #region // Methods

    public void ClickFormulaUnitComboInput() => ActionsHelper.Click(_byFormulaUnitComboInput);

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

    public string GetFormulaUnit() => ActionsHelper.ReturnAttributeValue(_byFormulaUnitComboInput, "title");

    public void SelectAFormulaUnit(string unitName)
    {
      Formula.FormulaUnit = unitName;
      ActionsHelper.Click(_byFormulaUnitComboInput);
      ActionsHelper.Clear(_byFormulaUnitComboInput);
      ActionsHelper.SendKeys(_byFormulaUnitComboInput, Formula.FormulaUnit);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }
    #endregion // Methods
  }
}
