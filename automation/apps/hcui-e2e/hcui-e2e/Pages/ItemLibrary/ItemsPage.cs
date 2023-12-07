using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.ItemLibrary
{
  public class ItemsPage : BasePageModel
  {
    public ItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCancelButton = By.Id("cancelButton");
    private By _byCatalogueNumber = By.Id("txtCatalogNumber");
    private By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    private By _byCreateItemButton = By.Id("createItemList");
    private By _byCreateNewCustomItembutton = By.Id("btnCreateNewCustomItem");
    private By _byFirstDataTestRow = By.CssSelector("[data-test-row=\"0\"]");
    private By _byFolderNameDisplayed = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byGridCatalogueNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byGridItemDecription = By.CssSelector("[data-test-field='description']");
    private By _byGridItemType = By.CssSelector("[data-test-field='itemType']");
    private By _byGridLabor = By.CssSelector("[data-test-field='labor']");
    private By _byGridLaborUnit = By.CssSelector("[data-test-field='laborQuantity']");
    private By _byGridManufacturer = By.CssSelector("[data-test-field='manufacturer']");
    private By _byGridMaterial = By.CssSelector("[data-test-field='material']");
    private By _byGridPrice = By.CssSelector("[data-test-field='price']");
    private By _byGridPriceUnit = By.CssSelector("[data-test-field='priceQuantity']");
    private By _byGridQuantityIs = By.CssSelector("[data-test-field='quantityIs']");
    private By _byGridSize = By.CssSelector("[data-test-field='sizeString']");
    private By _byItemDescription = By.Id("txtItemDescription");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byItemType = By.CssSelector("ng-select[id='txtItemType'] input[type='text']");
    private By _byLabor = By.Id("txtLabor");
    private By _byLaborUnit = By.Id("txtLaborQuantity");
    private By _byLengthBased = By.Id("length-based");
    private By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    private By _byManufacturer = By.CssSelector("ng-select[id='txtManufacturer'] input[type='text']");
    private By _byMaterial = By.CssSelector("ng-select[id='txtMaterial'] input[type='text']");
    private By _byPrice = By.Id("txtPrice");
    private By _byPriceField = By.CssSelector("[data-test-field=\"price\"]");
    private By _byPriceUnit = By.Id("txtPriceQuantity");
    private By _byQuantityIs = By.Id("quantity-is");
    private By _bySecondItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-2\"]");
    private By _bySizeOne = By.Id("txtSizeOne");
    private By _bySizeThree = By.Id("txtSizeThree");
    private By _bySizeTwo = By.Id("txtSizeTwo");
    private By _bySubmitButton = By.Id("submitButton");
    private By _byTakeoffButton = By.Id("add-search-item");

    #endregion By locators

    #region Methods

    public string CatalogNumberDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridCatalogueNumber, index: elementNo);

    public void ClickAddNewCustomItemButton() => ActionsHelper.Click(_byCreateNewCustomItembutton);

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

    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);

    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_byTakeoffButton);

      WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

      WaitHelper.WaitUntilElementIsVisible(_bySubmitButton);
    }

    public void DoubleClickFolderDisplayed() => ActionsHelper.DoubleClick(_byFolderNameDisplayed);

    public void DoubleClickItemListDisplayed() => ActionsHelper.DoubleClick(_byItemListNameDisplayed);

    public void DoubleClickSecondItemListDisplayed() => ActionsHelper.DoubleClick(_bySecondItemListNameDisplayed);

    public void EnterCatalogueNumber(string catalogueNumber)
    {
      ActionsHelper.Clear(_byCatalogueNumber);
      ActionsHelper.SendKeys(_byCatalogueNumber, catalogueNumber);
    }

    public void EnterDataInCountTextbox(string data) => ActionsHelper.SendKeys(_byCountTxtBox, data);

    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_byLengthTxtBox, data);

    public void EnterItemDescription(string itemDescription)
    {
      ActionsHelper.Clear(_byItemDescription);
      ActionsHelper.SendKeys(_byItemDescription, itemDescription);
    }

    public void EnterItemType(string ItemType)
    {
      ActionsHelper.Click(_byItemType);
      ActionsHelper.SendKeys(_byItemType, ItemType + Keys.Tab);
    }

    public void EnterLabor(string Labor)
    {
      ActionsHelper.Clear(_byLabor);
      ActionsHelper.SendKeys(_byLabor, Labor);
    }

    public void EnterLaborUnit(string LaborUnit)
    {
      ActionsHelper.Clear(_byLaborUnit);
      ActionsHelper.SendKeys(_byLaborUnit, LaborUnit);
    }

    public void EnterManufacturer(string Manufacturer)
    {
      ActionsHelper.Click(_byManufacturer);
      ActionsHelper.SendKeys(_byManufacturer, Manufacturer + Keys.Tab);
    }

    public void EnterMaterial(string Material)
    {
      ActionsHelper.Click(_byMaterial);
      ActionsHelper.SendKeys(_byMaterial, Material + Keys.Enter);
    }

    public void EnterPrice(string Price)
    {
      ActionsHelper.Clear(_byPrice);
      ActionsHelper.SendKeys(_byPrice, Price);
    }

    public void EnterPriceUnit(string PriceUnit)
    {
      ActionsHelper.Clear(_byPriceUnit);
      ActionsHelper.SendKeys(_byPriceUnit, PriceUnit);
    }

    public void EnterSizeOne(string Size)
    {
      ActionsHelper.Clear(_bySizeOne);
      ActionsHelper.SendKeys(_bySizeOne, Size);
    }

    public void EnterSizeThree(string Size)
    {
      ActionsHelper.Clear(_bySizeThree);
      ActionsHelper.SendKeys(_bySizeThree, Size);
    }

    public void EnterSizeTwo(string Size)
    {
      ActionsHelper.Clear(_bySizeTwo);
      ActionsHelper.SendKeys(_bySizeTwo, Size);
    }

    public string ItemDescriptionDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridItemDecription, index: elementNo);

    public string ItemItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridItemType, index: elementNo);

    public string ItemLaborDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridLabor, index: elementNo);

    public string ItemLaborUnitDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridLaborUnit, index: elementNo);

    public string ItemManufacturerDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridManufacturer, index: elementNo);

    public string ItemMaterialDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridMaterial, index: elementNo);

    public string ItemPriceDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridPrice, index: elementNo);

    public string ItemPriceUnitDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridPriceUnit, index: elementNo);

    public string ItemQuantityIsDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridQuantityIs, index: elementNo);

    public string ItemSizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridSize, index: elementNo);

    public void SelectCountQuantityIs(string CountBasedQuantityIs)
    {
      ActionsHelper.ClickOnEqualText(_byQuantityIs, CountBasedQuantityIs);
    }

    public void SelectLengthQuantityIs(string LengthBasedQuantityIs)
    {
      ActionsHelper.Click(_byQuantityIs);
      ActionsHelper.ClickOnEqualText(_byLengthBased, LengthBasedQuantityIs);
    }

    public void WaitForPriceFieldToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byPriceField, Times.FIVE_SECONDS);

    #endregion Methods
  }
}
