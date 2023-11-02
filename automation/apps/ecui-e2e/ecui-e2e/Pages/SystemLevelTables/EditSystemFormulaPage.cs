using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class EditSystemFormulaPage : BasePageModel
  {
    public EditSystemFormulaPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byFormulaNameTextInput = By.CssSelector("input[id='formula-name']");

    #endregion // By Locators

    #region // Methods

    public void EditFormulaName(string name)
    {
      ActionsHelper.Click(_byFormulaNameTextInput);
      ActionsHelper.Clear(_byFormulaNameTextInput);
      ActionsHelper.SendKeys(_byFormulaNameTextInput, name);
    }

    public string GetFormulaName() => ActionsHelper.ReturnAttributeValue(_byFormulaNameTextInput, "value");

    public void WaitUntilTextToBePresentInFormulaNameInputField() => WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byFormulaNameTextInput, "value", "");

    #endregion // Methods
  }
}
