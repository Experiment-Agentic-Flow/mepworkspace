using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class NewTakeoffItemSidePanelPage : BasePageModel
  {
    public NewTakeoffItemSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _bySidePanel = By.Id("sidePanel");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCloseIcon = By.CssSelector("div[class='side-panel side-panel-right open'] div[class='header'] div button[id='closePanel']");
    private By _byCreateTakeoff = By.Id("submitButton");
    private By _byItemDescriptionTextInput = By.Id("txtItemDescription");
    private By _byItemTypeComboBox = By.Id("itemTypeSelect");
    private By _byItemTypeOptions = By.CssSelector("div[role='option']");
    private By _byCountTextInput = By.Id("count");
    private By _byWidthTextInput = By.Id("width");
    private By _byHeightTextInput = By.Id("height");
    private By _byPerimeterTextInput = By.Id("perimeter");
    private By _byElementSurfaceArea = By.Id("elementSurfaceArea");

    #endregion // By Locators

    #region // Methods

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickCreateTakeoffButton() => ActionsHelper.Click(_byCreateTakeoff);

    public void ClickItemTypeComboBox() => ActionsHelper.Click(_byItemTypeComboBox);

    public void ClickCountQuantityField() => ActionsHelper.Click(_byCountTextInput);

    public void ClickWidthQuantityField() => ActionsHelper.Click(_byWidthTextInput);

    public void ClickHeightQuantityField() => ActionsHelper.Click(_byHeightTextInput);

    public void ClickPerimeterQuantityField() => ActionsHelper.Click(_byPerimeterTextInput);

    public void ClickElementSurfaceAreaQuantityField() => ActionsHelper.Click(_byElementSurfaceArea);

    public void EnterTakeoffItemDescription(string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description);

    public bool IsSidePanelDisplayed() => ActionsHelper.IsElementDisplayed(_bySidePanel, Times.FIVE_SECONDS);

    public void SelectItemType(string typeName)
    {
      ClickItemTypeComboBox();
      ActionsHelper.ClickOnEqualText(_byItemTypeOptions, typeName);
    }

    #endregion // Methods
  }
}
