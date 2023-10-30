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
    public EditSystemFormulaPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaNameTextInput = By.CssSelector("input[id='formula-name']");

    public string GetFormulaName() => ActionsHelper.ReturnAttributeValue(_byFormulaNameTextInput, "value");
    public void WaitUntilTextToBePresentInFormulaNameInputField() => WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byFormulaNameTextInput, "value", "");
    public void EditFormulaName(string name)
    {
      ActionsHelper.Click(_byFormulaNameTextInput);
      ActionsHelper.Clear(_byFormulaNameTextInput);
      ActionsHelper.SendKeys(_byFormulaNameTextInput, name);
    }

  }
}
