using OpenQA.Selenium;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class EditSystemFormulaPage : BasePageModel
  {
    public EditSystemFormulaPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaNameTextInput = By.CssSelector("input[id='formula-name']");
    private IWebElement _formulaNameTextInput => WebDriver.FindElement(_byFormulaNameTextInput);
  
    public string GetFormulaName() => ActionsHelper.ReturnAttributeValue(_formulaNameTextInput, _byFormulaNameTextInput, "value");
    public void WaitUntilFormulaNameTextInputIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFormulaNameTextInput);
    public void EditFormulaName(string name) => ActionsHelper.ClearAndSendKeys(_formulaNameTextInput, name);
    

  }
}
