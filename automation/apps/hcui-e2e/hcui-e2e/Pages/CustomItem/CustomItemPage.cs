using System.Collections.Generic;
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
    By _byCreateItemButton = By.Id("secondaryButtonContainer");
    By _bytakeoffButton = By.Id("createContainer");
    By _byQuantityTextbox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    By _byCommitButton = By.Id("submitButton");

    // IWebElement elements
    private IWebElement _createItemButton => WebDriver.FindElement(By.Id("secondaryButtonContainer"));
    private IWebElement _takeoffButton => WebDriver.FindElement(By.Id("createContainer"));
    private IWebElement _quantityTextbox => WebDriver.FindElement(_byQuantityTextbox);
    private IWebElement _commitButton => WebDriver.FindElement(_byCommitButton);
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");

    //Grid Locators
    private IWebElement _customItemGrid => WebDriver.FindElement(By.Id("takeoffGrid"));
    private By _byCustomItemDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    private IWebElement _customItemDataTable => _customItemGrid.FindElement(_byCustomItemDataTable);
    private By _byAllRowsInCustomItemGrid = By.TagName("tr");
    private IReadOnlyCollection<IWebElement> _allRowsInCustomItemGrid => _customItemDataTable.FindElements(_byAllRowsInCustomItemGrid);
    private By _byGridCellInputBox = By.CssSelector("div.dx-texteditor-input-container > input");
    private IWebElement _gridCellInputBox => _customItemDataTable.FindElement(_byGridCellInputBox);
    private By _byCellEditor = By.XPath("div[@class^='dx-editor-cell']");
    private By _byCatalogNumberHeader = By.CssSelector("[data-test-header=\"catalogNumber\"]");
    By _byRowSelector = By.CssSelector(".row-selector.read-only-cell");
    private IReadOnlyCollection<IWebElement> _allRowSelectors => _customItemDataTable.FindElements(_byRowSelector);

    //Methods
    public void ClickCreateButton() => ActionsHelper.Click(_createItemButton);
    public void ClickOnLineItem(int index) => ActionsHelper.Click(_allRowSelectors.ElementAt(index));
    public void ClickOnTakeoffButton() => ActionsHelper.Click(_takeoffButton);
    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.ClearAndSendKeys(_quantityTextbox, data);
    public void ClickCommitButton() => ActionsHelper.Click(_commitButton);
    public int ReturnNoOfRowsInGrid() => _allRowsInCustomItemGrid.Count - 1;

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
 
    public string GetExpectedCellValue(string scenarioRegionIndustry,CustomItemsData customItemColumns, CustomItemGridColumns column)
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

    public void WaitForTakeoffButtonToBeClickableAndVisible() => _waitHelper.WaitUntilElementIsClickable(_bytakeoffButton);
    public void WaitForCatalogNumberHeaderToBeVisible() => _waitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForCreateItemButtonToBeVisibleAndClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateItemButton);
  }
}
