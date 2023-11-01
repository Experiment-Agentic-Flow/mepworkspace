using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class TakeoffCustomItemSliderPage : BasePageModel
  {
    public TakeoffCustomItemSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By elements

    private By _byQuantityTextbox = By.CssSelector("[data-test-field=\"quantity\"] > div > div.dx-texteditor-input-container > input");
    private By _byCommitButton = By.Id("submitButton");

    #endregion By elements

    #region Methods

    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTextbox, quantity);

    public void ClickCommitButton() => ActionsHelper.Click(_byCommitButton);

    #endregion Methods
  }
}
