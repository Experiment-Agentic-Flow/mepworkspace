using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class UnitsComboBoxPage : BasePageModel
  {
    public UnitsComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byUnitComboInputs = By.CssSelector("input[id*='unit' i]");

    #endregion // By Locators

    #region // Methods

    public void ClickUnitComboInput(int unitComboIndex) => ActionsHelper.Click(_byUnitComboInputs, unitComboIndex);

    public string GetUnitByIndex(int index) => ActionsHelper.ReturnText(_byUnitComboInputs, index);

    public void SelectAUnit(int unitComboIndex, string unitName)
    {
      ActionsHelper.Click(_byUnitComboInputs, unitComboIndex);
      WebDriver.SwitchTo().ActiveElement().Clear();
      ActionsHelper.SendKeys(_byUnitComboInputs, unitName, unitComboIndex);
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    #endregion // Methods
  }
}
