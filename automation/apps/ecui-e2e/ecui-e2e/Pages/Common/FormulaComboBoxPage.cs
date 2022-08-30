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
  public class FormulaComboBoxPage : BasePageModel
  {
    public FormulaComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaComboInputs = By.CssSelector("input[id*=':formulaIdInput']");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _formulaComboInputs => WebDriver.FindElements(_byFormulaComboInputs);

    public void ClickFormulaComboInput(int index) => ActionsHelper.ClickByIndex(_formulaComboInputs, index);

    public string GetFormulaByIndex(int index) => ActionsHelper.ReturnText(_formulaComboInputs.ElementAt(0), _byFormulaComboInputs);
  }
}
