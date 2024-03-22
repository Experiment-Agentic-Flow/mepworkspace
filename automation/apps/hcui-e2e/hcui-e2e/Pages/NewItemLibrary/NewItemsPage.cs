using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.NewItemLibrary
{
  public class NewItemsPage : BasePageModel
  {
    public NewItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byItem = By.CssSelector("[data-test-isseeded='false']");
    private By _byCreateItemButton = By.Id("createContentListItem");
    private By _byTextBox = By.CssSelector(".dx-texteditor-input");
    private By _byCatalogNumber = By.CssSelector("[data-test-field = 'itemProps.catalogNumber']");
    private By _byItemDescription = By.CssSelector(".text-truncate.dx-template-wrapper[data-test-field = 'description']");
    private By _bySize = By.CssSelector("[data-test-field = 'itemProps.size']");
    private By _byMaterial = By.CssSelector("[data-test-field = 'itemProps.material']");
    private By _byItemType = By.CssSelector("[data-test-field = 'itemProps.itemType']");
    private By _byManufacturer = By.CssSelector("[data-test-field = 'itemProps.manufacturer']");
    private By _byPrice = By.CssSelector("[data-test-field = 'itemProps.unitPrice']");
    private By _byPriceUnit = By.CssSelector("[data-test-field = 'itemProps.priceQuantity']");
    private By _byLaborHours = By.CssSelector("[data-test-field = 'itemProps.laborHours']");
    private By _byLaborUnit = By.CssSelector("[data-test-field = 'itemProps.laborQuantity']");
    private By _byMeasureType = By.CssSelector("[data-test-field = 'itemProps.measureType']");
    private By _bySelectCountBasedFromDropDown = By.CssSelector("div[class='dx-item dx-list-item dx-list-item-selected'] div[class='dx-item-content dx-list-item-content']");
    private By _bySelectLengthBasedFromDropDown = By.CssSelector("div[class='dx-item dx-list-item'] div[class='dx-item-content dx-list-item-content']");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byDeleteButton = By.Id("deleteContentListItem");
    private By _byYesRemoveButton = By.Id("modalSubmit");
    private By _byTakeoffBaseHeader = By.CssSelector("[aria-label = 'Column Takeoff Base']");

    #endregion By locators

    #region Methods

    public void ClickTakeoffBaseHeader() => ActionsHelper.Click(_byTakeoffBaseHeader);

    public void ClickTheRow(string dataTestRow)
    {
      //By _byItemRow = By.CssSelector($"#itemsGrid [data-test-field='rowSelector'][data-test-row='{dataTestRow}']");
      //ActionsHelper.Click(_byItemRow);
      //By _byItemRow = By.CssSelector("[data-test-field='rowSelector'][data-test-row='0']");
      //ActionsHelper.MoveToElement(_byItemRow);
    }

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byItemDescription, index: index);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickYesRemoveButton() => ActionsHelper.Click(_byYesRemoveButton);

    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);

    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);

    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_bySize, index: index);

    public string ReturnTextForMaterial(int index) => ActionsHelper.ReturnText(_byMaterial, index: index);

    public string ReturnTextForItemType(int index) => ActionsHelper.ReturnText(_byItemType, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_byPrice, index: index);

    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_byPriceUnit, index: index);

    public string ReturnTextForLabor(int index) => ActionsHelper.ReturnText(_byLaborHours, index: index);

    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_byLaborUnit, index: index);

    public string ReturnTextForTakeoffBase(int index) => ActionsHelper.ReturnText(_byMeasureType, index: index);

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

    public void EnterCatalogNumber(string catalogNumber) => ActionsHelper.SendKeys(_byTextBox, catalogNumber + Keys.Tab);

    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byTextBox, itemDescription + Keys.Tab);

    public void EnterSize(string size) => ActionsHelper.SendKeys(_byTextBox, size + Keys.Tab);

    public void EnterMaterial(string material) => ActionsHelper.SendKeys(_byTextBox, material + Keys.Tab);

    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byTextBox, itemType + Keys.Tab);

    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byTextBox, manufacturer + Keys.Tab);

    public void EnterPrice(string price) => ActionsHelper.SendKeys(_byTextBox, price + Keys.Tab);

    public void EnterPriceUnit(string priceUnit) => ActionsHelper.SendKeys(_byTextBox, priceUnit + Keys.Tab);

    public void EnterLabor(string labor) => ActionsHelper.SendKeys(_byTextBox, labor + Keys.Tab);

    public void EnterLaborUnit(string laborUnit) => ActionsHelper.SendKeys(_byTextBox, laborUnit + Keys.Tab);

    public void SelectCountQuantityIs(string measureType)
    {
      ActionsHelper.Click(_byTextBox);
      ActionsHelper.ClickOnEqualText(_bySelectCountBasedFromDropDown, measureType);
    }

    public void SelectLengthQuantityIs(string measureType)
    {
      ActionsHelper.Click(_byTextBox);
      ActionsHelper.ClickOnEqualText(_bySelectLengthBasedFromDropDown, measureType);
    }

    public void HitTabKey() => ActionsHelper.HitTabKey();

    public void IsCreateItemButtonEnabled() => ActionsHelper.IsElementDisplayed(_byCreateItemButton);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementDisplayed(_byDeleteButton);

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilElementTextIsEqual(_byGreenToastMessage, toastmessage);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}
