using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NewItemLibrary
{
  public class NewItemsPage : BasePageModel
  {
    public NewItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCatalogNumber = By.CssSelector("[data-test-field = 'itemProps.catalogNumber']");
    private By _byCreateItemButton = By.Id("createContentListItem");
    private By _byDeleteButton = By.Id("deleteContentListItem");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byItem = By.CssSelector("[data-test-isseeded='false']");
    private By _byItemDescription = By.CssSelector(".text-truncate.dx-template-wrapper[data-test-field = 'description']");
    private By _byItemType = By.CssSelector("[data-test-field = 'itemProps.itemType']");
    private By _byLaborHours = By.CssSelector("[data-test-field = 'itemProps.laborHours']");
    private By _byLaborUnit = By.CssSelector("[data-test-field = 'itemProps.laborQuantity']");
    private By _byManufacturer = By.CssSelector("[data-test-field = 'itemProps.manufacturer']");
    private By _byMaterial = By.CssSelector("[data-test-field = 'itemProps.material']");
    private By _byMeasureType = By.CssSelector("[data-test-field = 'itemProps.measureType']");
    private By _byNoItemsMessage = By.Id("noDataInfographic");
    private By _byPrice = By.CssSelector("[data-test-field = 'itemProps.unitPrice']");
    private By _byPriceUnit = By.CssSelector("[data-test-field = 'itemProps.priceQuantity']");
    private By _bySelectMeasureTypeFromDropDown = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _bySize = By.CssSelector("[data-test-field = 'itemProps.size']");
    private By _byTextBox = By.CssSelector(".dx-texteditor-input");
    private By _byYesRemoveButton = By.Id("modalSubmit");
    private By _byUniqueWarningMessage = By.CssSelector("div[class='dx-overlay-wrapper dx-invalid-message dx-invalid-message-always dx-datagrid-invalid-message'] div[class='dx-overlay-content']");

    #endregion By locators

    #region Methods

    public bool IsUniqueWarningMessageDisplayed() => ActionsHelper.IsElementVisible(_byUniqueWarningMessage, Times.FIVE_SECONDS);

    public void ClickCreateItemButton()
    {
      try
      {
        // click the button
        ActionsHelper.Click(_byCreateItemButton);
      }
      catch (StaleElementReferenceException)
      {
        // Retry clicking
        ActionsHelper.Click(_byCreateItemButton);
      }
    }

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickItemDisplayed(int i)
    {
      try
      {
        ActionsHelper.Click(_byItem, index: i);
        ActionsHelper.PressDownArrowKey();
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byItem, index: i);
        ActionsHelper.PressDownArrowKey();
      }
    }

    public void ClickRowSelector(string rowIndexOfItem)
    {
      By _byRowSelector = By.CssSelector($"#itemsGrid tr[aria-rowindex='{rowIndexOfItem}'] td[aria-colindex='1']");
      ActionsHelper.Click(_byRowSelector);
    }

    public void ClickYesRemoveButton() => ActionsHelper.Click(_byYesRemoveButton);

    public void EnterCatalogNumber(string catalogNumber) => ActionsHelper.SendKeys(_byTextBox, catalogNumber + Keys.Tab);

    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byTextBox, itemDescription + Keys.Tab);

    public void UpdateItemDescription()
    {
      ActionsHelper.Click(_byItemDescription);
      ActionsHelper.Clear(_byTextBox);
    }

    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byTextBox, itemType + Keys.Tab);

    public void EnterLabor(string labor) => ActionsHelper.SendKeys(_byTextBox, labor + Keys.Tab);

    public void EnterLaborUnit(string laborUnit) => ActionsHelper.SendKeys(_byTextBox, laborUnit + Keys.Tab);

    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byTextBox, manufacturer + Keys.Tab);

    public void EnterMaterial(string material) => ActionsHelper.SendKeys(_byTextBox, material + Keys.Tab);

    public void EnterPrice(string price) => ActionsHelper.SendKeys(_byTextBox, price + Keys.Tab);

    public void EnterPriceUnit(string priceUnit) => ActionsHelper.SendKeys(_byTextBox, priceUnit + Keys.Tab);

    public void EnterSize(string size) => ActionsHelper.SendKeys(_byTextBox, size + Keys.Tab);

    public void HitTabKey() => ActionsHelper.HitTabKey();

    public void IsCreateItemButtonEnabled() => ActionsHelper.IsElementDisplayed(_byCreateItemButton);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementDisplayed(_byDeleteButton, Times.FIVE_SECONDS);    // set the time to 5 seconds because the button is not always enabled

    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);

    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);

    public string ReturnTextForItemType(int index) => ActionsHelper.ReturnText(_byItemType, index: index);

    public string ReturnTextForLabor(int index) => ActionsHelper.ReturnText(_byLaborHours, index: index);

    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_byLaborUnit, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public string ReturnTextForMaterial(int index) => ActionsHelper.ReturnText(_byMaterial, index: index);

    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_byPrice, index: index);

    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_byPriceUnit, index: index);

    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_bySize, index: index);

    public string ReturnTextForTakeoffBase(int index) => ActionsHelper.ReturnText(_byMeasureType, index: index);

    public void SelectCountQuantityIs(string measureType)
    {
      ActionsHelper.Click(_byTextBox);
      ActionsHelper.ClickOnEqualText(_bySelectMeasureTypeFromDropDown, measureType);
    }

    public void SelectLengthQuantityIs(string measureType)
    {
      ActionsHelper.Click(_byTextBox);
      ActionsHelper.ClickOnEqualText(_bySelectMeasureTypeFromDropDown, measureType);
    }

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilElementTextIsEqual(_byGreenToastMessage, toastmessage);

    public void VerifyValidationErrorMessage(string errorMessage) => WaitHelper.WaitUntilElementTextIsEqual(_byUniqueWarningMessage, errorMessage);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}
