using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.SearchAndReplace
{
  public class SearchAndReplacePage : BasePageModel
  {
    public SearchAndReplacePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By elements

    private By _byAllContentSourcesDisplayed = By.CssSelector(".ng-option-label");
    private By _byCatalogNumberHeader = By.CssSelector("#customItemTakeoffGrid [data-test-header='catalogNumber']");
    private By _byContentSearchInput = By.CssSelector("#replaceItemSlider #contentSearchInput");
    private By _byContentSources = By.CssSelector("#replaceItemSlider #content-sources");
    private By _byCusomItemLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffCustomItem");
    private By _byFirstDataTestRow = By.CssSelector("#replaceItemSlider [data-test-field = 'description']");
    private By _byFirstDataTestRowTradeService = By.CssSelector(".search-results-panel .dx-datagrid-rowsview .dx-datagrid-table.dx-datagrid-table-fixed tr.dx-row.dx-data-row[aria-rowindex=\"1\"]");
    private By _byFirstItemListName = By.CssSelector("#replaceItemSlider .dx-treelist-text-content");
    private By _bySecondItemListName = By.CssSelector("#replaceItemSlider [aria-level='1'][aria-rowindex='2']");
    private By _byLibraryLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffSearch");
    private By _byReplaceItemButton = By.Id("replaceItemButton");
    private By _byRowSelector = By.CssSelector(".audittrail-item-replace-panel #mepGrid .dx-row.dx-data-row.dx-column-lines");
    private By _bySearchButton = By.Id("btnSearch");
    private By _byReplaceMultipleInstanceCheckBox = By.Id("replaceCheckbox");
    private By _bySelectSizeDropDown = By.Id("sizeSelect");
    private By _bySelectSizeDropDownOptions = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _bySelectSizeDropdownArrow = By.CssSelector("#sizeSelect .ng-select-container .ng-arrow-wrapper");
    private By _byFavoritesLink = By.CssSelector(".audittrail-item-replace-toolbar #favoritesTakeoff");

    #endregion By elements

    #region Methods

    public void ClickFavoritesLink() => ActionsHelper.Click(_byFavoritesLink);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickCustomItemsLink() => ActionsHelper.Click(_byCusomItemLink);

    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);

    public void ClickSecondItemList() => ActionsHelper.Click(_bySecondItemListName);

    public void ClickFirstDataRowTradeService()
    {
      try
      {
        ActionsHelper.Click(_byFirstDataTestRowTradeService);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byFirstDataTestRowTradeService);
      }
    }

    public void ClickItemListName(int index = 0)
    {
      if (index == 0)
      {
        ActionsHelper.Click(_byFirstItemListName);
      }
      else
      {
        ActionsHelper.Click(_byFirstItemListName, index: index);
      }
    }

    public void ClickSecondItemListName() => ActionsHelper.Click(_bySecondItemListName);

    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byRowSelector, index: index);

    public void ClickReplaceItemButton() => ActionsHelper.Click(_byReplaceItemButton);

    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);

    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_byContentSearchInput, data);

    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);

    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);

    public void WaitForReplaceItemButtontoBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byReplaceItemButton);

    public void ClickReplaceMultipleInstanceCheckBox() => ActionsHelper.Click(_byReplaceMultipleInstanceCheckBox);

    public void ClickOnCustomItemsTab()
    {
      ClickCustomItemsLink();
      WaitForCatalogNumberHeaderToBeVisible();
    }

    public bool IsSelectSizeDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectSizeDropDown);

    public void ClickSelectSize() => ActionsHelper.Click(_bySelectSizeDropDown);

    public void SelectSize(string size) => ActionsHelper.ClickOnEqualText(_bySelectSizeDropDownOptions, size);

    public void ClickSelectSizeDropDownArrow() => ActionsHelper.Click(_bySelectSizeDropdownArrow);

    #endregion Methods
  }
}
