using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Summary
{
  public class SummaryPage : BasePageModel
  {
    public SummaryPage(WebDriverManager webDriverManager, WaitHelper waitHelper) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAlternativeIcon = By.CssSelector(".summary-description-alternate-icon");
    private By _byCancelSendQuoteButton = By.Id("cancel-send-quote-button");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byClearEmptyItem = By.Id("clearFilteredNotification");
    private By _byColumnGrouping = By.Id("columnGrouping");
    private By _byColumnPickerContainer = By.Id("columnPickerContainer");
    private By _byConfirmSendQuoteButton = By.Id("confirm-send-quote-button");
    private By _byContact = By.CssSelector("[data-test-field='inputContactEmail']");
    private By _byDiscountMuliplier = By.CssSelector("[data-test-field='discountMultiplier']");
    private By _byDrawingGroupHeader = By.CssSelector("[data-test-group-header='drawingId']");
    private By _byFooterData = By.CssSelector("[class='dx-datagrid-summary-item dx-datagrid-text-content overall-total']");
    private By _byGetSupplierPricesButton = By.Id("summary-get-supplier-prices");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byGroupItemSelector = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _byGroupItemSelectorDropdown = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byIconTrash = By.Id("iconTrash");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byItemType = By.CssSelector("[data-test-field='itemType']");
    private By _byItemTypeGroupHeader = By.CssSelector("[data-test-group-header='itemType']");
    private By _byLabor = By.CssSelector("[data-test-field='labor']");
    private By _byLaborQuantity = By.CssSelector("[data-test-field='laborQuantity']");
    private By _byLaborTotal = By.CssSelector("[data-test-field='laborTotal']");
    private By _byManufacturer = By.CssSelector("[data-test-field='manufacturer']");
    private By _byManufacturerGroupHeader = By.CssSelector("[data-test-group-header='manufacturer']");
    private By _byMaterialGroupHeader = By.CssSelector("[data-test-group-header='componentProperties.material']");
    private By _byMissingLaborViewButton = By.Id("missingLaborViewBtn");
    private By _byMissingPriceViewButton = By.Id("missingPriceViewBtn");
    private By _byNetPrice = By.CssSelector("[data-test-field='netPrice']");
    private By _byNotificationIcon = By.Id("summary-notifications-toolbar-itemContainer");
    private By _byPriceQuantity = By.CssSelector("[data-test-field='priceQuantity']");
    private By _byQuantityCount = By.CssSelector("[data-test-field='quantityCount']");
    private By _byQuantityLength = By.CssSelector("[data-test-field='quantityLength']");
    private By _byQuotes = By.CssSelector("[data-test-field='quotes']");
    private By _byScrollbar = By.CssSelector(".dx-datagrid-rowsview .dx-scrollbar-horizontal .dx-scrollable-scroll-content");
    private By _bySelectAllCheckBox = By.CssSelector("div[aria-label='Select all'] span[class='dx-checkbox-icon']");
    private By _bySelectRowCheckBox = By.CssSelector("[aria-label =\"Select row\"] .dx-checkbox-container");
    private By _bySendForQuoteButton = By.Id("summary-send-for-quote");
    private By _bySendQuoteName = By.Id("send-quote-title-edit");
    private By _byShowOnlyRowsWithNotification = By.Id("viewMenuItem-0");
    private By _bySizeString = By.CssSelector("[data-test-field='sizeString']");
    private By _bySummaryGrid = By.Id("summaryGrid");
    private By _bySummaryNotificationText = By.CssSelector(".notifications-filter-applied");
    private By _bySummaryToolBar = By.Id("summaryToolbar");
    private By _bySupplier = By.CssSelector("[data-test-field='supplier']");
    private By _bySupplierGroupHeader = By.CssSelector("[data-test-group-header='supplier']");
    private By _byTotalPrice = By.CssSelector("[data-test-field='priceTotal']");
    private By _byTotalPriceWithGrouping = By.CssSelector(".dx-datagrid-summary-item.dx-datagrid-text-content.dx-datagrid-group-text-content");
    private By _byUnitPrice = By.CssSelector("[data-test-field='unitPrice']");
    private By _byUpdateNetPriceIcon = By.CssSelector("[data-test-field='netPrice']> div > div.col-auto.mr-2");
    private By _byWBSGroupHeader = By.CssSelector("#summaryGrid #summaryWbsGrouping");
    private By byInputGridCellDiscountMultiplier = By.CssSelector("[aria-colindex=\"16\"] .dx-texteditor-input");
    private By byInputGridCellLabor = By.CssSelector("[aria-colindex=\"18\"] .dx-texteditor-input");
    private By byInputGridCellNetPrice = By.CssSelector("[aria-colindex=\"17\"] .dx-texteditor-input");
    private By byInputGridCellSupplier = By.CssSelector("[aria-colindex=\"11\"] .dx-texteditor-input");

    #endregion By locators

    #region Methods

    public void ClickClearEmptyItemLink() => ActionsHelper.Click(_byClearEmptyItem);

    public void ClickColumnGrouping() => ActionsHelper.Click(_byColumnGrouping);

    public void ClickDiscountMultiplierTextbox(int index) => ActionsHelper.Click(_byDiscountMuliplier, index: index);

    public void ClickGetSupplierPricesButton() => ActionsHelper.Click(_byGetSupplierPricesButton);

    public void ClickGroupItemSelectorDropdown() => ActionsHelper.Click(_byGroupItemSelectorDropdown);

    public void ClickIconTrash() => ActionsHelper.Click(_byIconTrash);

    public void ClickLaborTextbox(int index) => ActionsHelper.Click(_byLabor, index: index);

    public void ClickMissingLaborButton()
    {
      ActionsHelper.MoveToElement(_byMissingLaborViewButton);
      ActionsHelper.Click(_byMissingLaborViewButton);
    }

    public void ClickMissingPriceButton()
    {
      ActionsHelper.MoveToElement(_byMissingPriceViewButton);
      ActionsHelper.Click(_byMissingPriceViewButton);
    }

    public void ClickNetPriceTextbox(int index) => ActionsHelper.Click(_byNetPrice, index: index);

    public void ClickNotificationIcon() => ActionsHelper.Click(_byNotificationIcon);

    public void ClickRowCheckBox() => ActionsHelper.Click(_bySelectRowCheckBox);

    public void ClickSelectAllCheckBox() => ActionsHelper.Click(_bySelectAllCheckBox);

    public void ClickSendForQuoteButton() => ActionsHelper.Click(_bySendForQuoteButton);

    public void ClickShowOnlyRowsWithNotification()
    {
      ActionsHelper.MoveToElement(_byShowOnlyRowsWithNotification);
      ActionsHelper.Click(_byShowOnlyRowsWithNotification);
    }

    public void ClickSupplierTextBox(int index) => ActionsHelper.Click(_bySupplier, index: index);

    public void EnterContactName(string emailAddress)
    {
      ActionsHelper.Click(_byContact);
      ActionsHelper.SendKeys(_byContact, emailAddress + Keys.Enter);
    }

    public void EnterDataInDiscountMultiplierTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDiscountMuliplier);
      ActionsHelper.SendKeys(byInputGridCellDiscountMultiplier, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public void EnterDataInLaborTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byLabor);
      ActionsHelper.SendKeys(byInputGridCellLabor, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public void EnterDataInNetPriceTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byNetPrice);
      ActionsHelper.SendKeys(byInputGridCellNetPrice, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public void EnterDataInSupplierTextbox(string value, int index) => ActionsHelper.SendKeys(byInputGridCellSupplier, value + Keys.Enter, index: index);

    public void EnterQuoteName(string quoteName)
    {
      ActionsHelper.MoveToElement(_bySendQuoteName);
      ActionsHelper.SendKeys(_bySendQuoteName, quoteName);
    }

    public void IsAlternativeIconVisible() => ActionsHelper.IsElementVisible(_byAlternativeIcon);

    public bool IsCancelSendQuoteButtonEnabled() => ActionsHelper.IsElementEnabled(_byCancelSendQuoteButton);

    public bool IsCancelSendQuoteButtonvisible() => ActionsHelper.IsElementVisible(_byCancelSendQuoteButton);

    public bool IsClearEmptyItemEnabled() => ActionsHelper.IsElementEnabled(_byClearEmptyItem, Times.TEN_SECONDS);

    public bool IsClearEmptyItemLinkVisible() => ActionsHelper.IsElementVisible(_byClearEmptyItem);

    public bool IsColumnGroupingVisible() => ActionsHelper.IsElementVisible(_byColumnGrouping);

    public bool IsColumnPickerContainerVisible() => ActionsHelper.IsElementVisible(_byColumnPickerContainer);

    public bool IsDrawingFilterInvisible() => ActionsHelper.IsElementInvisible(_byDrawingGroupHeader);

    public bool IsGetSupplierPricesButtonEnabled() => ActionsHelper.IsElementEnabled(_byGetSupplierPricesButton, Times.THREE_SECONDS);

    public void IsIconTrashEnabled() => ActionsHelper.IsElementEnabled(_byIconTrash);

    public bool IsItemTypeFilterInvisible() => ActionsHelper.IsElementInvisible(_byItemTypeGroupHeader);

    public bool IsMissingLaborViewButtonEnabled() => ActionsHelper.IsElementEnabled(_byMissingLaborViewButton, Times.TEN_SECONDS);

    public bool IsMissingPriceViewButtonEnabled() => ActionsHelper.IsElementEnabled(_byMissingPriceViewButton, Times.TEN_SECONDS);

    public void IsNotificationDisplayed(string supplierPricedMessage) => ActionsHelper.IsElementVisible(By.CssSelector("div[title='" + supplierPricedMessage + "']"));

    public bool IsNotificationIconEnabled() => ActionsHelper.IsElementEnabled(_byNotificationIcon, Times.TEN_SECONDS);

    public void IsNotificationIconVisible() => ActionsHelper.IsElementVisible(_byNotificationIcon);

    public bool IsScrollBarDisplayed() => ActionsHelper.IsElementDisplayed(_byScrollbar, Times.FIVE_SECONDS);

    public void IsSendQuoteButtonEnabled() => ActionsHelper.IsElementEnabled(_bySendForQuoteButton);

    public void IsSendQuoteButtonVisible() => ActionsHelper.IsElementVisible(_bySendForQuoteButton);

    public bool IsShowOnlyRowsWithNotificationEnabled() => ActionsHelper.IsElementEnabled(_byShowOnlyRowsWithNotification, Times.TEN_SECONDS);

    public bool IsSupplierFilterInvisible() => ActionsHelper.IsElementInvisible(_bySupplierGroupHeader);

    public void IsUpdateNetPriceIconVisible() => ActionsHelper.IsElementVisible(_byUpdateNetPriceIcon);

    public bool IsWBSFilterInvisible() => ActionsHelper.IsElementInvisible(_byWBSGroupHeader);

    public void MoveSummaryScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public void MoveSummaryScrollbarToLeft(int[] coords) => ActionsHelper.MoveScrollbarToLeft(_byScrollbar, coords);

    public int ReturnNoOfRowsInSummaryGrid() => ActionsHelper.ReturnCount(_byCatalogNumber);

    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);

    public string ReturnTextForDiscountMultiplier(int index) => ActionsHelper.ReturnText(_byDiscountMuliplier, index: index);

    public string ReturnTextForDrawingFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_byDrawingGroupHeader, index: i);
      return text;
    }

    public string ReturnTextForItemDescription(int index)
    {
      try
      {
        return ActionsHelper.ReturnText(_byItemDescription, index: index);
      }
      catch (StaleElementReferenceException)
      {
        return ActionsHelper.ReturnText(_byItemDescription, index: index);
      }
    }

    public string ReturnTextForItemType(int index) => ActionsHelper.ReturnText(_byItemType, index: index);

    public string ReturnTextForItemTypeFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_byItemTypeGroupHeader, index: i);
      return text;
    }

    public string ReturnTextForLabor(int index) => ActionsHelper.ReturnText(_byLabor, index: index);

    public string ReturnTextForLaborQuantity(int index) => ActionsHelper.ReturnText(_byLaborQuantity, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public string ReturnTextForManufacturerFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_byManufacturerGroupHeader, index: i).Trim();
      return text;
    }

    public string ReturnTextForMaterialFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_byMaterialGroupHeader, index: i).Trim();
      return text;
    }

    public string ReturnTextForNetPrice(int index) => ActionsHelper.ReturnText(_byNetPrice, index: index);

    public string ReturnTextForPriceQuantity(int index) => ActionsHelper.ReturnText(_byPriceQuantity, index: index);

    public string ReturnTextForQuantityCount(int index) => ActionsHelper.ReturnText(_byQuantityCount, index: index);

    public string ReturnTextForQuantityLength(int index) => ActionsHelper.ReturnText(_byQuantityLength, index: index);

    public string ReturnTextForQuotes(int index) => ActionsHelper.ReturnText(_byQuotes, index: index);

    public string ReturnTextForSizeString(int index) => ActionsHelper.ReturnText(_bySizeString, index: index);

    public string ReturnTextForSummaryNotificationText() => ActionsHelper.ReturnText(_bySummaryNotificationText);

    public string ReturnTextForSupplier(int index) => ActionsHelper.ReturnText(_bySupplier, index: index);

    public string ReturnTextForSupplierFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_bySupplierGroupHeader, index: i);
      return text;
    }

    public string ReturnTextForTotalLabor(int index) => ActionsHelper.ReturnText(_byLaborTotal, index: index);

    public string ReturnTextForTotalLaboreWithGrouping(int i)
    {
      string text = ActionsHelper.ReturnText(_byTotalPriceWithGrouping, index: i);
      return text;
    }

    public string ReturnTextForTotalPrice(int index) => ActionsHelper.ReturnText(_byTotalPrice, index: index);

    public string ReturnTextForTotalPriceWithGrouping(int i)
    {
      string text = ActionsHelper.ReturnText(_byTotalPriceWithGrouping, index: i);
      return text;
    }

    public string ReturnTextForUnitPrice(int index) => ActionsHelper.ReturnText(_byUnitPrice, index: index);

    public string ReturnTextForWBSFilter(int i)
    {
      string text = ActionsHelper.ReturnText(_byWBSGroupHeader, index: i);
      return text;
    }

    public string ReturnTotalLaborInFooter() => ActionsHelper.ReturnText(_byFooterData, index: 1);

    public string ReturnTotalPriceInFooter() => ActionsHelper.ReturnText(_byFooterData, index: 0);

    public void SelectDrawingFromGroupItemSelectorDropdown(string drawing) => ActionsHelper.ClickOnEqualText(_byGroupItemSelector, drawing);

    public void SubmitSendQuote() => ActionsHelper.Click(_byConfirmSendQuoteButton);

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byGreenToastMessage, toastmessage);

    public void WaitForCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumber);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForMissingLaborViewButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byMissingLaborViewButton);

    public void WaitForMissingPriceViewButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byMissingPriceViewButton);

    public void WaitForShowOnlyRowsWithNotificationToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byShowOnlyRowsWithNotification);

    public void WaitForSummaryFooterDataToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFooterData);

    public void WaitForSummaryGridToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySummaryGrid);

    public void WaitForSummaryToolBarToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySummaryToolBar);

    public void EnterDataInDiscountMultiplierTextboxBasedOnIndex(string value, int index, int rowindex)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDiscountMuliplier, rowindex);
      ActionsHelper.SendKeys(byInputGridCellDiscountMultiplier, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    #endregion Methods
  }
}
