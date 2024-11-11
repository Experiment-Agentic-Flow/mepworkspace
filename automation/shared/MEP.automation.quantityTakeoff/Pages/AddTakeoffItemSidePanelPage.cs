using MEP.automation.core;
using MEP.automation.core.Values;
using MEP.automation.quantityTakeoff.Configs;
using OpenQA.Selenium;

namespace MEP.automation.quantityTakeoff.Pages
{
  public class AddTakeoffItemSidePanelPage : BasePageModel
  {
    public AddTakeoffItemSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byAddTakeoff = By.Id("submitButton");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCloseIcon = By.CssSelector("div[class='side-panel side-panel-right open'] div[class='header'] div button[id='closePanel']");
    private By _byCountTextInput = By.Id("count");
    private By _byElementSurfaceArea = By.Id("elementSurfaceArea");
    private By _byHeightTextInput = By.Id("height");
    private By _byItemDescriptionTextInput = By.Id("txtItemDescription");
    private By _byItemTypeComboBox = By.Id("itemTypeSelect");
    private By _byItemTypeListBox = By.CssSelector("ng-select[id=\"itemTypeSelect\"] ng-dropdown-panel[role=\"listbox\"]");
    private By _byItemTypeOptions = By.CssSelector("div[role='option']");
    private By _byItemTypeTextInput = By.CssSelector("ng-select[id=\"itemTypeSelect\"] div div div input");
    private By _byPerimeterTextInput = By.Id("perimeter");
    private By _bySidePanel = By.Id("sidePanel");
    private By _byWidthTextInput = By.Id("width");

    #endregion // By Locators

    #region // Methods

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoff);

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickCountQuantityField() => ActionsHelper.Click(_byCountTextInput);

    public void ClickElementSurfaceAreaQuantityField() => ActionsHelper.Click(_byElementSurfaceArea);

    public void ClickHeightQuantityField() => ActionsHelper.Click(_byHeightTextInput);

    public void ClickItemTypeComboBox() => ActionsHelper.Click(_byItemTypeComboBox);

    public void ClickPerimeterQuantityField() => ActionsHelper.Click(_byPerimeterTextInput);

    public void ClickWidthQuantityField() => ActionsHelper.Click(_byWidthTextInput);

    public void EnterTakeoffItemDescription(string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description);

    public bool IsItemTypeComboBoxEnabled() => ActionsHelper.IsElementEnabled(_byItemTypeTextInput, Times.FIVE_SECONDS);

    public bool IsItemTypeListBoxDisplayed() => ActionsHelper.IsElementDisplayed(_byItemTypeListBox, Times.FIVE_SECONDS);

    public bool IsSidePanelDisplayed() => ActionsHelper.IsElementDisplayed(_bySidePanel, Times.FIVE_SECONDS);

    public void SelectItemType(ItemType typeName)
    {
      ClickItemTypeComboBox();
      ActionsHelper.ClickOnEqualText(_byItemTypeOptions, typeName.ToString());
    }

    public string ReturnAddTakeoffElementDescription() => ActionsHelper.ReturnAttributeValue(_byItemDescriptionTextInput, "title");

    #endregion // Methods

  }
}
