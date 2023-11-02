using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class CostTypeMultiSelectComboBoxPage : BasePageModel
  {
    public CostTypeMultiSelectComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCostTypeCombobox = By.CssSelector("button[id*='CostTypes' i]");

    #endregion // By Locators

    #region // Methods

    public void ClickCostTypeCombobox(int index) => ActionsHelper.Click(_byCostTypeCombobox, index);

    #endregion // Methods
  }
}
