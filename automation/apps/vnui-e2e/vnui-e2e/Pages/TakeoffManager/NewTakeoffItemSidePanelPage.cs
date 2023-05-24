using MEP.automation.core;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class NewTakeoffItemSidePanelPage : BasePageModel
  {
    public NewTakeoffItemSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCreateTakeoff = By.Id("submitButton");
    private By _byItemDescriptionTextInput = By.Id("txtItemDescription");
    private By _byItemTypeComboBox = By.Id("itemTypeSelect");
    private By _byItemTypeOptions = By.CssSelector("div[role='option']");

    #endregion // By Locators

    #region // Methods

    public void ClickCreateTakeoffButton() => ActionsHelper.Click(_byCreateTakeoff);

    public void ClickItemTypeComboBox() => ActionsHelper.Click(_byItemTypeComboBox);

    public void EnterTakeoffItemDescription(string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description);

    public void SelectItemType(string typeName)
    {
      ClickItemTypeComboBox();
      ActionsHelper.ClickOnEqualText(_byItemTypeOptions, typeName);
    }

    #endregion // Methods
  }
}
