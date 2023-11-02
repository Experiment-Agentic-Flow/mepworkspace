using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class FormulaComboBoxPage : BasePageModel
  {
    public FormulaComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byFormulaComboInputs = By.CssSelector("input[id*=':formulaIdInput']");

    #endregion // By Locators

    #region // Methods

    public void ClickFormulaComboInput(int index) => ActionsHelper.Click(_byFormulaComboInputs, index);

    public string GetFormulaByIndex(int index) => ActionsHelper.ReturnText(_byFormulaComboInputs, index);

    #endregion // Methods
  }
}
