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
    private By _byAssemblyEditValidationMessage = By.CssSelector("#detailsSection > div > mep-assembly-takeoff-detail > form > div:nth-child(2) > mep-takeoff-measure > form > label");
    private By _byAssemblyLink = By.Id("assembliesTakeoff");
    private By _byAssemblySearchInput = By.Id("contentSearchInput");
    private By _byAssemblySources = By.CssSelector("#content-sources");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCatalogNumber = By.CssSelector("div[data-test-info-text='itemCatalogNumber']");
    private By _byColumnPicker = By.Id("columnPicker");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    private By _byDeleteContainer = By.Id("deleteContainer");
    private By _byDescription = By.Id("itemDescriptionTextArea");
    private By _byEstimateTakeoffAuditTrail = By.Id("estimateTakeoffAuditTrail");
    private By _byFavoritesFirstItem = By.CssSelector(".dx-treelist-text-content");
    private By _byFavoritesTakeoff = By.Id("favoritesTakeoff");
    private By _byFirstDataRowAssembliesName = By.CssSelector("[data-test-field='name']");
    private By _byFirstDataRowEstimateAssembliesCreatedDate = By.CssSelector("[data-test-field='createdDate']");
    private By _byFirstDataRowEstimateAssembliesDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byFirstDataRowEstimateAssembliesModifiedDate = By.CssSelector("[data-test-field='lastUpdatedDate']");
    private By _byFirstDataTestRow = By.CssSelector("[data-test-row='0']");
    private By _byFirstDataTestRowGraphicalAssembly = By.CssSelector("[data-test-field='name']");
    private By _byFirstDataTestRowGraphicalLibrary = By.CssSelector("[data-test-field='itemDescription']");
    private By _byFirstDataTestRowGraphicalItemLibrary = By.CssSelector("[data-test-field='description']");
    private By _byFirstDataTestRowMyContent = By.CssSelector("[data-test-field='description']");
    private By _byFirstItemListName = By.ClassName("dx-treelist-text-content");
    private By _byHowManyCell = By.CssSelector("#assemblyItemsGrid div[data-test-field=\"quantity\"]");
    private By _byHowManyTxtCell = By.CssSelector("#assemblyItemsGrid .dx-texteditor-input");
    private By _byHowOftenCell = By.CssSelector("#assemblyItemsGrid div[data-test-field=\"frequency\"]");
    private By _byItemDescription = By.CssSelector("div[data-test-info-text='itemDescription']");
    private By _byItemType = By.Id("measureType");
    private By _bylaborUnit = By.CssSelector("div[data-test-field='laborQuantity']");
    private By _byLabour = By.CssSelector("div[data-test-field='labor']");
    private By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    private By _byItemsTab = By.Id("estimateTakeoffSearch");
    private By _byNotUniqueDescription = By.ClassName("theme-input-error-message");
    private By _byPlusSign = By.Id("addContainer");
    private By _byPrice = By.CssSelector("div[data-test-field='price']");
    private By _byPriceField = By.CssSelector("[data-test-field='price']");
    private By _byPriceUnit = By.CssSelector("div[data-test-field='priceQuantity']");
    private By _byQuantityTextbox = By.CssSelector("dx-number-box[data-test-field='quantity'] > div > div.dx-texteditor-input-container > input");
    private By _bySearchButton = By.Id("btnSearch");
    private By _bySelectLevel3Row5Drilldown = By.CssSelector("[aria-level='3'][aria-rowindex='6']");
    private By _bySelectRow1Drilldown = By.CssSelector("[aria-rowindex='1']");
    private By _bySelectLevel2Drilldown = By.CssSelector("[aria-level='2'][aria-rowindex='3']");
    private By _bySelectRow2Drilldown = By.CssSelector("[aria-rowindex='2']");
    private By _bySelectRow3Drilldown = By.CssSelector("[aria-level='3'][aria-rowindex='3']");
    private By _bySelectRow4Drilldown = By.CssSelector("[aria-level='4'][aria-rowindex='4']");
    private By _bySelectRow5Drilldown = By.CssSelector("[aria-level='5'][aria-rowindex='5']");
    private By _bySelectSizeDropdown = By.CssSelector("[data-test-select='itemSize']");
    private By _bySelectSizeDropdownOptions = By.CssSelector(".ng-dropdown-panel-items.scroll-host .ng-option-label");
    private By _bySize = By.CssSelector("div[data-test-readonly-info-text='itemSize']");
    private By _bySubmitButton = By.Id("submitButton");
    private By _byTakeoffButton = By.Id("buttonAddItem");
    private By _byAutomaticFittingsGenerateButton = By.CssSelector("#sectionContentsTemplate #toggle");

    #endregion By locators

    #region methods

    public void AppendCustomToDescription() => ActionsHelper.SendKeys(_byDescription, ActionsHelper.ReturnText(_byDescription) + " Custom");

    public string CatalogNumber() => ActionsHelper.ReturnText(_byCatalogNumber);

    public void ClickAnyDataRow(int index) => ActionsHelper.Click(_byFirstDataTestRow, index);

    public void ClickAssembliesLink() => ActionsHelper.Click(_byAssemblyLink);

    public void ClickAssemblySourcesDropdownArrow() => ActionsHelper.Click(_byAssemblySources);

    public void ClickAuditTrailLink() => ActionsHelper.Click(_byEstimateTakeoffAuditTrail);

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickColumnPicker() => ActionsHelper.Click(_byColumnPicker);

    public void ClickCommitButton() => ActionsHelper.Click(_bySubmitButton);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickFavoritesFirstItem(int index = 1)
    {
      if (index == 1)
      {
        ActionsHelper.Click(_byFavoritesFirstItem, index: 1);
      }
      else
      {
        ActionsHelper.Click(_byFavoritesFirstItem);
      }
    }

    public void ClickFavoritesLink() => ActionsHelper.Click(_byFavoritesTakeoff);

    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);

    public void ClickFirstDataRowForAssemblies() => ActionsHelper.Click(_byFirstDataRowAssembliesName);

    public void ClickFirstDataRowForGraphicalAssembly() => ActionsHelper.Click(_byFirstDataTestRowGraphicalAssembly);

    public void ClickFirstDataRowForGraphicalLibrary() => ActionsHelper.Click(_byFirstDataTestRowGraphicalLibrary);

    public void ClickFirstDataRowForGraphicalItemLibrary() => ActionsHelper.Click(_byFirstDataTestRowGraphicalItemLibrary);

    public void ClickFirstDataRowMyContent() => ActionsHelper.Click(_byFirstDataTestRowMyContent);

    public void ClickFirstItemListName() => ActionsHelper.Click(_byFirstItemListName);

    public void ClickLevel3Row5Drilldown() => ActionsHelper.Click(_bySelectLevel3Row5Drilldown);

    public void ClickItemsTab() => ActionsHelper.Click(_byItemsTab);

    public void ClickPlusSign() => ActionsHelper.Click(_byPlusSign);

    public void ClickRow1Drilldown() => ActionsHelper.Click(_bySelectRow1Drilldown);

    public void ClickRow2Drilldown() => ActionsHelper.Click(_bySelectRow2Drilldown);

    public void ClickLevel2Drilldown() => ActionsHelper.Click(_bySelectLevel2Drilldown);

    public void ClickRow3Drilldown() => ActionsHelper.Click(_bySelectRow3Drilldown);

    public void ClickRow4Drilldown() => ActionsHelper.Click(_bySelectRow4Drilldown);

    public void ClickRow5Drilldown() => ActionsHelper.Click(_bySelectRow5Drilldown);

    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);

    public void ClickSelectSizeDropdown() => ActionsHelper.Click(_bySelectSizeDropdown);

    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_byTakeoffButton);
      WaitHelper.WaitUntilElementIsVisible(_byCancelButton);
      WaitHelper.WaitUntilElementIsVisible(_bySubmitButton);
    }

    public void EnterDataInAssemblySourceSearchTextbox(string searchText)
    {
      ActionsHelper.Clear(_byAssemblySearchInput);
      ActionsHelper.SendKeys(_byAssemblySearchInput, searchText);
    }

    public void EnterDataInContentSourceSearchTextbox(string data)
    {
      ActionsHelper.Clear(_byContentSearchInput);
      ActionsHelper.SendKeys(_byContentSearchInput, data);
    }

    public void EnterDataInCountTextbox(string data) => ActionsHelper.SendKeys(_byCountTxtBox, data + Keys.Tab);

    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_byLengthTxtBox, data);

    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.SendKeys(_byQuantityTextbox, data);

    public bool IsCountQuantityTextBoxDisabled() => ActionsHelper.IsElementEnabled(_byCountTxtBox, Times.THREE_SECONDS);

    public bool IsCountQuantityTextBoxEnabled() => ActionsHelper.IsElementEnabled(_byCountTxtBox, Times.THREE_SECONDS);

    public bool IsLengthQuantityTextBoxDisabled() => ActionsHelper.IsElementEnabled(_byLengthTxtBox, Times.THREE_SECONDS);

    public bool IsLengthQuantityTextBoxEnabled() => ActionsHelper.IsElementEnabled(_byLengthTxtBox, Times.THREE_SECONDS);

    public bool IsSelectSizeDropDownDisplayed() => ActionsHelper.IsElementDisplayed(_bySelectSizeDropdown);

    public string ItemDescription() => ActionsHelper.ReturnText(_byItemDescription);

    public string ItemType() => ActionsHelper.ReturnText(_byItemType);

    public string Labor() => ActionsHelper.ReturnText(_byLabour);

    public string LaborUnit() => ActionsHelper.ReturnText(_bylaborUnit);

    public string Price() => ActionsHelper.ReturnText(_byPrice);

    public string PriceUnit() => ActionsHelper.ReturnText(_byPriceUnit);

    public void ReplaceDataInCountTextbox(string data)
    {
      ActionsHelper.Clear(_byCountTxtBox);
      ActionsHelper.SendKeys(_byCountTxtBox, data, 0);
    }

    public void ReplaceDataInHowMany(string data)
    {
      ActionsHelper.Click(_byHowManyCell);
      ActionsHelper.Clear(_byHowManyTxtCell);
      IsDeleteContainerEnabled();
      ActionsHelper.SendKeys(_byHowManyTxtCell, data + Keys.Enter);
    }

    public void ClickHowOftenCell() => ActionsHelper.Click(_byHowOftenCell);

    private void IsDeleteContainerEnabled() => ActionsHelper.IsElementEnabled(_byDeleteContainer, Times.THREE_SECONDS);

    public void ReplaceDataInLengthTextbox(string data)
    {
      ActionsHelper.Clear(_byLengthTxtBox);
      ActionsHelper.SendKeys(_byLengthTxtBox, data, 0);
    }

    public string ReturnTextAssemblyEditValidationMessage() => ActionsHelper.ReturnText(_byAssemblyEditValidationMessage);

    public string ReturnTextForAssemblyDescription() => ActionsHelper.ReturnAttributeValue(_byDescription, "title");

    public string ReturnTextForAssemblyName() => ActionsHelper.ReturnText(_byFirstDataRowAssembliesName);

    public string ReturnTextForEstimateAssembliesCreatedDate() => ActionsHelper.ReturnText(_byFirstDataRowEstimateAssembliesCreatedDate);

    public string ReturnTextForEstimateAssembliesDescription() => ActionsHelper.ReturnText(_byFirstDataRowEstimateAssembliesDescription);

    public string ReturnTextForEstimateAssembliesModifiedDate() => ActionsHelper.ReturnText(_byFirstDataRowEstimateAssembliesModifiedDate);

    public string ReturnTextFrom5Drilldown() => ActionsHelper.ReturnText(_bySelectRow5Drilldown);

    public void SelectAssemblySource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllAssemblySourcesDisplayed, contentSource);

    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);

    public void SelectSize(string size) => ActionsHelper.ClickOnEqualText(_bySelectSizeDropdownOptions, size);

    public string Size() => ActionsHelper.ReturnText(_bySize);

    public void WaitForAssembliesLinkToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblyLink);

    public void WaitForAssemblySourcesDropdownArrowToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblySources);

    public void WaitForNotUniqueDescriptionToBeDisplayed() => WaitHelper.WaitUntilElementIsVisible(_byNotUniqueDescription);

    public void WaitForPriceFieldToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byPriceField);

    public bool IsItemsTabDisplayed() => ActionsHelper.IsElementDisplayed(_byItemsTab);

    public void ClickAutomaticFittingsGenerateButton() => ActionsHelper.Click(_byAutomaticFittingsGenerateButton);

    #endregion methods
  }
}
