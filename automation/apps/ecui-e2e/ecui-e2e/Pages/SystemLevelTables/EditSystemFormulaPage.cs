using OpenQA.Selenium;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Helper.SystemLevelTables;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class EditSystemFormulaPage : BasePageModel
  {
    private Formula _formula;
    public EditSystemFormulaPage(WebDriverManager webDriverManager, Formula formula) : base(webDriverManager)
    {
      _formula = formula;
    }

    private By _byFormulaNameTextInput = By.CssSelector("input[id='formula-name']");
    private IWebElement _formulaNameTextInput => WebDriver.FindElement(_byFormulaNameTextInput);

    public string GetFormulaName() => ActionsHelper.ReturnAttributeValue(_formulaNameTextInput, _byFormulaNameTextInput, "value");
    public void WaitUntilTextToBePresentInFormulaNameInputField() => WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byFormulaNameTextInput, "value", "");
    public void EditFormulaName(string name)
    {
      ActionsHelper.ClearAndSendKeys(_formulaNameTextInput, name);
      _formula.FormulaName = GetFormulaName();
    }

  }
}
