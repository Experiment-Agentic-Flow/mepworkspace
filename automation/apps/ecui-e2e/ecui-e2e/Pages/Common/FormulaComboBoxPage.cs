using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class FormulaComboBoxPage : BasePageModel
  {
    public FormulaComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaComboInputs = By.CssSelector("input[id*=':formulaIdInput']");

    public void ClickFormulaComboInput(int index) => ActionsHelper.Click(_byFormulaComboInputs, index);

    public string GetFormulaByIndex(int index) => ActionsHelper.ReturnText(_byFormulaComboInputs, index);
  }
}
