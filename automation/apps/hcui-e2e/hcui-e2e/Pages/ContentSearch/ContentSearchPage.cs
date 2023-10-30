using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.ContentSearch
{
  public class ContentSearchPage : BasePageModel
  {
    public ContentSearchPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAllAssemblySourcesDisplayed = By.CssSelector(".ng-option-label");
    private By _byAllContentSourcesDisplayed = By.CssSelector(".ng-option-label");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _byAssemblyLink = By.Id("assembliesTakeoff");
    private By _byAssemblySearchInput = By.Id("contentSearchInput");
    private By _byAssemblySources = By.Id("content-sources");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byColumnPicker = By.Id("columnPicker");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    private By _byDescription = By.Id("itemDescriptionTextArea");
    private By _byEstimateTakeoffAuditTrail = By.Id("estimateTakeoffAuditTrail");
    private By _byFavoritesFirstItem = By.ClassName("dx-treelist-text-content");
    private By _byFavoritesTakeoff = By.Id("favoritesTakeoff");
    private By _byFirstDataRowAssembliesName = By.CssSelector("[data-test-field='name']");
    private By _byFirstDataTestRow = By.CssSelector("[data-test-row=\"0\"]");
    private By _byFirstDataTestRowGraphicalAssembly = By.CssSelector("[data-test-field=\"name\"]");
    private By _byFirstDataTestRowGraphicalLibrary = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _byFirstDataTestRowGraphicalMyContent = By.CssSelector("[data-test-field=\"description\"]");
    private By _byFirstItemListName = By.ClassName("dx-treelist-text-content");
    private By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    private By _byLibraryLink = By.Id("estimateTakeoffSearch");
    private By _byPriceField = By.CssSelector("[data-test-field=\"price\"]");
    private By _byQuantityTextbox = By.CssSelector("dx-number-box[data-test-field='quantity'] > div > div.dx-texteditor-input-container > input");
    private By _bySearchButton = By.Id("btnSearch");
    private By _bySelectRow1Drilldown = By.CssSelector("[aria-rowindex='1']");
    private By _bySelectRow2Drilldown = By.CssSelector("[aria-rowindex='2']");
    private By _bySelectRow3Drilldown = By.CssSelector("[aria-level='3'][aria-rowindex='3']");
    private By _bySelectRow4Drilldown = By.CssSelector("[aria-level='4'][aria-rowindex='4']");
    private By _bySubmitButton = By.Id("submitButton");
    private By _byTakeoffButton = By.Id("add-search-item");
    private By _bySelectSizeDropdown = By.CssSelector("[data-test-select='itemSize']");
    private By _bySelectSizeDropdownOptions = By.CssSelector(".ng-dropdown-panel-items.scroll-host .ng-option-label");
    private By _byCatalogNumber = By.CssSelector("div[data-test-info-text='itemCatalogNumber']");
    private By _bySize = By.CssSelector("div[data-test-readonly-info-text='itemSize']");
    private By _byItemDescription = By.CssSelector("div[data-test-info-text='itemDescription']"); 
    private By _byItemType = By.Id("measureType");
    private By _byPrice = By.CssSelector("div[data-test-field=\"price\"]");
    private By _byLabour = By.CssSelector("div[data-test-field=\"labor\"]");
    private By _byPriceUnit = By.CssSelector("div[data-test-field=\"priceQuantity\"]");
    private By _bylaborUnit = By.CssSelector("div[data-test-field=\"laborQuantity\"]");
    private By _byComponentGroup = By.ClassName("dx-treelist-text-content");
    private By _byBoxesCabinets = By.XPath("//div[.='Boxes & Cabinets']");
    private By _byBoxAccessories = By.XPath("//div[.='Box Accessories']");
    private By _byAddADepthRing = By.XPath("//div[.='Add-A-Depth Ring']");

    #endregion By locators

    #region methods

    public void ClickAssembliesLink() => ActionsHelper.Click(_byAssemblyLink);

    public void ClickAssemblySourcesDropdownArrow() => ActionsHelper.Click(_byAssemblySources);

    public void ClickAuditTrailLink() => ActionsHelper.Click(_byEstimateTakeoffAuditTrail);

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickColumnPicker() => ActionsHelper.Click(_byColumnPicker);

    public void ClickCommitButton() => ActionsHelper.Click(_bySubmitButton);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickFavoritesFirstItem() => ActionsHelper.Click(_byFavoritesFirstItem);

    public void ClickFavoritesLink() => ActionsHelper.Click(_byFavoritesTakeoff);

    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);

    public void ClickFirstDataRowForAssemblies() => ActionsHelper.Click(_byFirstDataRowAssembliesName);

    public void ClickFirstDataRowForGraphicalAssembly() => ActionsHelper.Click(_byFirstDataTestRowGraphicalAssembly);

    public void ClickFirstDataRowForGraphicalLibrary() => ActionsHelper.Click(_byFirstDataTestRowGraphicalLibrary);

    public void ClickFirstDataRowForGraphicalMyContent() => ActionsHelper.Click(_byFirstDataTestRowGraphicalMyContent);

    public void ClickFirstItemListName() => ActionsHelper.Click(_byFirstItemListName);

    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);

    public void ClickRow1Drilldown() => ActionsHelper.Click(_bySelectRow1Drilldown);

    public void ClickRow2Drilldown() => ActionsHelper.Click(_bySelectRow2Drilldown);

    public void ClickRow3Drilldown() => ActionsHelper.Click(_bySelectRow3Drilldown);

    public void ClickRow4Drilldown() => ActionsHelper.Click(_bySelectRow4Drilldown);

    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);
    public void ClickSelectSizeDropdown() => ActionsHelper.Click(_bySelectSizeDropdown);
    public bool IsSelectSizeDropDownDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectSizeDropdown);

    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_byTakeoffButton);
      WaitHelper.WaitUntilElementIsVisible(_byCancelButton);
      WaitHelper.WaitUntilElementIsVisible(_bySubmitButton);
    }

    public void EnterDataInAssemblySourceSearchTextbox(string searchText) => ActionsHelper.SendKeys(_byAssemblySearchInput, searchText);

    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_byContentSearchInput, data);

    public void EnterDataInCountTextbox(string data) => ActionsHelper.SendKeys(_byCountTxtBox, data);

    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_byLengthTxtBox, data);

    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.SendKeys(_byQuantityTextbox, data);

    public bool IsCountQuantityTextBoxDisabled() => ActionsHelper.IsElementEnabled(_byCountTxtBox, Times.FIVE_SECONDS);

    public bool IsCountQuantityTextBoxEnabled() => ActionsHelper.IsElementEnabled(_byCountTxtBox, Times.FIVE_SECONDS);

    public bool IsLengthQuantityTextBoxDisabled() => ActionsHelper.IsElementEnabled(_byLengthTxtBox, Times.FIVE_SECONDS);

    public bool IsLengthQuantityTextBoxEnabled() => ActionsHelper.IsElementEnabled(_byLengthTxtBox, Times.FIVE_SECONDS);

    public string ReturnTextForAssemblyDescription() => ActionsHelper.ReturnAttributeValue(_byDescription, "title");

    public string ReturnTextForAssemblyName() => ActionsHelper.ReturnText(_byFirstDataRowAssembliesName);

    public void SelectAssemblySource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllAssemblySourcesDisplayed, contentSource);

    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);

    public void WaitForPriceFieldToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byPriceField, Times.FIVE_SECONDS);
    public void SelectSize(string size) => ActionsHelper.ClickOnEqualText(_bySelectSizeDropdownOptions, size);
    public string CatalogNumber() => ActionsHelper.ReturnText(_byCatalogNumber);
    public string Size() => ActionsHelper.ReturnText(_bySize);
    public string ItemDescription() => ActionsHelper.ReturnText(_byItemDescription);
    public string ItemType() => ActionsHelper.ReturnText(_byItemType);
    public string Price() => ActionsHelper.ReturnText(_byPrice);
    public string Labor() => ActionsHelper.ReturnText(_byLabour);
    public string PriceUnit() => ActionsHelper.ReturnText(_byPriceUnit);
    public string LaborUnit() => ActionsHelper.ReturnText(_bylaborUnit);
    public void ClickComponentGroup() => ActionsHelper.Click(_byComponentGroup);

    public void ClickBoxesCabinets() => ActionsHelper.Click(_byBoxesCabinets);

    public void ClickBoxAccessories() => ActionsHelper.Click(_byBoxAccessories);

    public void ClickAddADepthRing() => ActionsHelper.Click(_byAddADepthRing);

    #endregion methods
  }
}
