using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class CustomItemPage : BasePageModel
  {
    public CustomItemPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By elements

    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byCatalogNumberHeader = By.CssSelector("[data-test-header='catalogNumber']");
    private By _byCreateItemButton = By.Id("secondaryButtonContainer");
    private By _byInput = By.CssSelector(".dx-texteditor-input");
    private By _byItemDescription = By.CssSelector("#customItemsTakeoffContainer [data-test-field='itemDescription']");
    private By _byItemType = By.CssSelector("[data-test-field='itemType']");
    private By _byLaborHrs = By.CssSelector("[data-test-field='labor']");
    private By _byLaborUnit = By.CssSelector("[data-test-field='laborQuantity']");
    private By _byManufacturer = By.CssSelector("[data-test-field='manufacturer']");
    private By _byPrice = By.CssSelector("[data-test-field='unitPrice']");
    private By _byPriceUnit = By.CssSelector("[data-test-field='priceQuantity']");
    private By _byRowSelector = By.CssSelector(".row-selector.read-only-cell");
    private By _bySize = By.CssSelector("[data-test-field='sizes']");
    private By _byTakeoffButton = By.Id("createContainer");
    private By _byCreateButton = By.Id("createButton");
    private By _byRepalceButton = By.Id("replace");

    #endregion By elements

    #region Methods

    public void IsRepalceButtonDisabled() => ActionsHelper.IsElementEnabled(_byRepalceButton, Times.THREE_SECONDS);

    public void IsCreateButtonDisabled() => ActionsHelper.IsElementEnabled(_byCreateButton, Times.THREE_SECONDS);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateItemButton);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byRowSelector, index: index);

    public void ClickTakeoffButton() => ActionsHelper.Click(_byTakeoffButton);

    public void EnterDataInCatalogNumberTextbox(string data) => EnterDataHelper(data, _byCatalogNumber);

    public void EnterDataInItemDescriptionTextbox(string data) => EnterDataHelper(data, _byItemDescription);

    public void EnterDataInItemTypeTextbox(string data) => EnterDataHelper(data, _byItemType);

    public void EnterDataInLaborTextbox(string data) => EnterDataHelper(data, _byLaborHrs);

    public void EnterDataInLaborUnitTextbox(string data) => EnterDataHelper(data, _byLaborUnit);

    public void EnterDataInManufacturerTextbox(string data) => EnterDataHelper(data, _byManufacturer);

    public void EnterDataInPriceTextbox(string data) => EnterDataHelper(data, _byPrice);

    public void EnterDataInPriceUnitTextbox(string data) => EnterDataHelper(data, _byPriceUnit);

    public bool IsCreateItemButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byCreateItemButton);

    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byItemDescription, Times.TEN_SECONDS);

    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);

    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);

    public string ReturnTextForItemType(int index) => ActionsHelper.ReturnText(_byItemType, index: index);

    public string ReturnTextForLaborHrs(int index) => ActionsHelper.ReturnText(_byLaborHrs, index: index);

    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_byLaborUnit, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_byPrice, index: index);

    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_byPriceUnit, index: index);

    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_bySize, index: index);

    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);

    public void WaitForTakeoffButtonToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsClickable(_byTakeoffButton);

    #endregion Methods

    #region private methods

    private void EnterDataHelper(string data, By locator)
    {
      WaitHelper.WaitUntilElementIsVisible(locator);
      ActionsHelper.Click(locator);
      ActionsHelper.Clear(_byInput);
      ActionsHelper.SendKeys(_byInput, data + Keys.Enter);
      WaitHelper.PowerNap("large");
    }

    #endregion private methods
  }
}
