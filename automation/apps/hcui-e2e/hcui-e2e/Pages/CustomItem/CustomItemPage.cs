using System.Collections.Generic;
using System.Data.Common;
using System.Drawing;
using System.Linq;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Pages.CustomItem
{
  public class CustomItemPage : BasePageModel
  {
    private WaitHelper _waitHelper;
    public CustomItemPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _waitHelper = new WaitHelper(webDriverManager);
    }
    
    // By elements
    private By _byCreateItemButton = By.Id("secondaryButtonContainer");
    private By _bytakeoffButton = By.Id("createContainer");
    private By _byCatalogNumber = By.CssSelector("[data-test-field=\"catalogNumber\"]");
    private By _byItemDescription = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _bySize = By.CssSelector("[data-test-field=\"sizes\"]");
    private By _byItemType = By.CssSelector("[data-test-field=\"itemType\"]");
    private By _byManufacturer = By.CssSelector("[data-test-field=\"manufacturer\"]");
    private By _byPrice = By.CssSelector("[data-test-field=\"unitPrice\"]");
    private By _byLaborHrs = By.CssSelector("[data-test-field=\"labor\"]");
    private By _byPriceUnit = By.CssSelector("[data-test-field=\"priceQuantity\"]");
    private By _byLaborUnit = By.CssSelector("[data-test-field=\"laborQuantity\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byCatalogNumberHeader = By.CssSelector("[data-test-header=\"catalogNumber\"]");
    private By _byCustomItemDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    private By _byAllRowsInCustomItemGrid = By.TagName("tr");
    private By _byRowSelector = By.CssSelector(".row-selector.read-only-cell");
    private By _byGridCellInputBox = By.CssSelector("div.dx-texteditor-input-container > input");
    private By _byCellEditor = By.XPath("div[@class^='dx-editor-cell']");
    
    //IWebElement
    private IWebElement _customItemGrid => WebDriver.FindElement(By.Id("takeoffGrid"));
    private IWebElement _customItemDataTable => _customItemGrid.FindElement(_byCustomItemDataTable);
    private IWebElement _gridCellInputBox => _customItemDataTable.FindElement(_byGridCellInputBox);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> _allCatalogNumbers => WebDriver.FindElements(_byCatalogNumber);
    private IReadOnlyCollection<IWebElement> _allItemDescriptions => WebDriver.FindElements(_byItemDescription);
    private IReadOnlyCollection<IWebElement> _allSizes => WebDriver.FindElements(_bySize);
    private IReadOnlyCollection<IWebElement> _allItemType => WebDriver.FindElements(_byItemType);
    private IReadOnlyCollection<IWebElement> _allManufacturer => WebDriver.FindElements(_byManufacturer);
    private IReadOnlyCollection<IWebElement> _allPrices => WebDriver.FindElements(_byPrice);
    private IReadOnlyCollection<IWebElement> _allLaborHrs => WebDriver.FindElements(_byLaborHrs);
    private IReadOnlyCollection<IWebElement> _allPriceUnits => WebDriver.FindElements(_byPriceUnit);
    private IReadOnlyCollection<IWebElement> _allLaborUnits => WebDriver.FindElements(_byLaborUnit);
    private IReadOnlyCollection<IWebElement> _allRowsInCustomItemGrid => _customItemDataTable.FindElements(_byAllRowsInCustomItemGrid);
    private IReadOnlyCollection<IWebElement> _allRowSelectors => _customItemDataTable.FindElements(_byRowSelector);

    //Methods
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateItemButton);
    public void ClickTakeoffButton() => ActionsHelper.Click(_bytakeoffButton);
    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_allCatalogNumbers.ElementAt(index), _byCatalogNumber);
    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_allItemDescriptions.ElementAt(index), _byItemDescription);
    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_allSizes.ElementAt(index), _bySize);
    public string ReturnTextForItemType(int index) => ActionsHelper.ReturnText(_allItemType.ElementAt(index), _byItemType);
    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_allManufacturer.ElementAt(index), _byManufacturer);
    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_allPrices.ElementAt(index), _byPrice);
    public string ReturnTextForLaborHrs(int index) => ActionsHelper.ReturnText(_allLaborHrs.ElementAt(index), _byLaborHrs);
    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_allPriceUnits.ElementAt(index), _byPriceUnit);
    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_allLaborUnits.ElementAt(index), _byLaborUnit);
    public bool IsCreateItemButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byCreateItemButton);
    public void WaitForTakeoffButtonToBeClickableAndVisible() => _waitHelper.WaitUntilElementIsClickable(_bytakeoffButton);
    public void WaitForCatalogNumberHeaderToBeVisible() => _waitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForCreateItemButtonToBeVisibleAndClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateItemButton);
    public int ReturnNoOfRowsInGrid() => _allRowsInCustomItemGrid.Count - 1;
    public void ClickOnLineItem(int index) => ActionsHelper.Click(_allRowSelectors.ElementAt(index));

    private IWebElement _getRequiredRow(int rowNumber)
    {
      return _allRowsInCustomItemGrid.ElementAt(rowNumber);
    }

    private By _getByForRequiredColumn(CustomItemGridColumns column)
    {
      return By.CssSelector("[data-test-field=" + column.ToString() + ']');
    }

    private IWebElement _getRequiredField(int rowNumber, CustomItemGridColumns column)
    {
      WaitHelper.WaitUntilElementIsClickable(_getByForRequiredColumn(column));
      return this._getRequiredRow(rowNumber).FindElement(_getByForRequiredColumn(column));
    }

    public string GetGridCellValue(int rowNumber, CustomItemGridColumns column)
    {
      WaitHelper.WaitUntilElementIsInvisible(_byCellEditor);
      return this._getRequiredField(rowNumber, column).Text;
    }

    public string GetExpectedCellValue(string scenarioRegionIndustry, CustomItemsData customItemColumns, CustomItemGridColumns column)
    {
      string expectedColumnValue = "";

      if (column == CustomItemGridColumns.catalogNumber)
      {
        expectedColumnValue = customItemColumns.catalogueNumber;
      }
      else if (column == CustomItemGridColumns.itemDescription)
      {
        expectedColumnValue = customItemColumns.itemDescription;
      }
      else if (column == CustomItemGridColumns.sizes)
      {
        if (!(scenarioRegionIndustry == RegionIndustry.CHElec.ToString() || scenarioRegionIndustry == RegionIndustry.CHMech.ToString()))
        {
          expectedColumnValue = customItemColumns.sizes;
        }
      }
      else if (column == CustomItemGridColumns.itemType)
      {
        expectedColumnValue = customItemColumns.itemType;
      }
      else if (column == CustomItemGridColumns.manufacturer)
      {
        expectedColumnValue = customItemColumns.manufacturer;
      }
      else if (column == CustomItemGridColumns.unitPrice)
      {
        expectedColumnValue = customItemColumns.price;
      }
      else if (column == CustomItemGridColumns.labor)
      {
        expectedColumnValue = customItemColumns.labor;
      }
      else if (column == CustomItemGridColumns.priceQuantity)
      {
        expectedColumnValue = customItemColumns.priceUnit;
      }
      else if (column == CustomItemGridColumns.laborQuantity)
      {
        expectedColumnValue = customItemColumns.laborUnit;
      }
      return expectedColumnValue;
    }

    public void EnterNewValueInGridCell(string scenarioRegionIndustry, CustomItemsData customItemColumns, int rowNumber, CustomItemGridColumns column)
    {
      ActionsHelper.Click(_getByForRequiredColumn(column), this._getRequiredField(rowNumber, column));
      if (column == CustomItemGridColumns.catalogNumber)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.catalogueNumber + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.itemDescription)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.itemDescription + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.sizes)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.sizes + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.itemType)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.itemType + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.manufacturer)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.manufacturer + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.unitPrice)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.price + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.labor)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.labor + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.priceQuantity)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.priceUnit + Keys.Enter);
      }
      else if (column == CustomItemGridColumns.laborQuantity)
      {
        ActionsHelper.Clear(_byGridCellInputBox);
        ActionsHelper.SendKeys(_byGridCellInputBox, customItemColumns.laborUnit + Keys.Enter);
      }
      WaitHelper.WaitUntilElementStalenessOf(_gridCellInputBox);
    }
  }
}
