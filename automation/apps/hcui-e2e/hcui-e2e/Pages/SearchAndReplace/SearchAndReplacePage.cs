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
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byCusomItemLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffCustomItem");
    private By _byFirstDataTestRow = By.CssSelector("[data-test-field = \"description\"]");
    private By _byFirstDataTestRowTradeService = By.CssSelector("body > mep-app:nth-child(1) > div:nth-child(1) > mep-layout:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > mep-estimate-takeoff:nth-child(2) > div:nth-child(1) > div:nth-child(2) > mep-takeoff-audit-trail:nth-child(2) > div:nth-child(1) > mep-takeoff-replace-item:nth-child(2) > div:nth-child(1) > mep-slider-panel:nth-child(1) > div:nth-child(3) > div:nth-child(2) > div:nth-child(9) > div:nth-child(2) > mep-content-search:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > mep-content-search-results-panel:nth-child(1) > div:nth-child(1) > div:nth-child(1) > mep-content-search-results:nth-child(3) > div:nth-child(1) > mep-grid:nth-child(1) > dx-data-grid:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > table:nth-child(1) > tbody:nth-child(2) > tr:nth-child(1)");
    private By _byFirstItemListName = By.ClassName("dx-treelist-text-content");
    private By _bySecondItemListName = By.CssSelector("tbody tr:nth-child(2) td:nth-child(1) div:nth-child(2)");
    private By _byLibraryLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffSearch");
    private By _byReplaceItemButton = By.Id("replaceItemButton");
    private By _byRowSelector = By.CssSelector("body > mep-app:nth-child(1) > div:nth-child(1) > mep-layout:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > mep-estimate-takeoff:nth-child(2) > div:nth-child(1) > div:nth-child(2) > mep-takeoff-audit-trail:nth-child(2) > div:nth-child(1) > mep-takeoff-replace-item:nth-child(2) > div:nth-child(1) > mep-slider-panel:nth-child(1) > div:nth-child(3) > div:nth-child(2) > div:nth-child(9) > div:nth-child(2) > mep-custom-item-takeoff-grid:nth-child(1) > div:nth-child(1) > mep-grid:nth-child(1) > dx-data-grid:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > table:nth-child(1) > tbody:nth-child(2) > tr:nth-child(1)");
    private By _bySearchButton = By.Id("btnSearch");
    private By _byReplaceMultipleInstanceCheckBox = By.Id("replaceCheckbox");

    #endregion By elements

    #region Methods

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

    public void ClickFirstItemListName() => ActionsHelper.Click(_byFirstItemListName);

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

    #endregion Methods
  }
}
