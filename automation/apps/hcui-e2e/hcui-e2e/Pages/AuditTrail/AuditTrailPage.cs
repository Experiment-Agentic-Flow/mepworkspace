using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.AuditTrail
{
  public class AuditTrailPage : BasePageModel
  {
    public AuditTrailPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By elements

    private By _byArea = By.CssSelector("#auditTrailGrid [data-test-field=\"workBreakdown4\"]");
    private By _byDropdown = By.CssSelector(".ng-arrow-wrapper");
    private By _byAreaInputField = By.CssSelector("[data-test-field=\"WorkBreakdown4\"]");
    private By _byAreaFilter = By.CssSelector("[data-test-field='wbsTagSearchFilter']");
    private By _byAssembliesLink = By.Id("assembliesTakeoff");
    private By _byAuditTrailLink = By.Id("estimateTakeoffAuditTrail");
    private By _byCatalogNumber = By.CssSelector("#auditTrailGrid [data-test-field='catalogNumber']");
    private By _byCatalogNumberHeader = By.CssSelector("[data-test-header='catalogNumber']");
    private By _byCount = By.CssSelector("#auditTrailGrid [data-test-field='count']");
    private By _byCountTextbox = By.CssSelector("#countInput .dx-texteditor-input");
    private By _byCustomItemLink = By.Id("estimateTakeoffCustomItem");
    private By _byCreateNewAreaTag = By.CssSelector("[data-test-field=\"createNewTag\"]");
    private By _byCreateNewAreaTagButton = By.Id("btnCreateWbsTag");
    private By _byCreateNewTagInputField = By.CssSelector("[data-test-field=\"tagName\"]");
    private By _byDeleteButton = By.CssSelector("#auditTrailGridToolbar #deleteButton");
    private By _byDiscountMultiplier = By.CssSelector("#auditTrailGrid [data-test-field='discountMultiplier']");
    private By _byDrawing = By.CssSelector("[data-test-field='drawingId']");
    private By _byDrawingOption = By.CssSelector(".drawing-option");
    private By _byDrawingInput = By.CssSelector("[data-test-field='drawingSearchFilter']");
    private By _byDrawingOpenDropDown = By.CssSelector("[data-test-field='openDrawingSelect']");
    private By _byDrawingListDropDown = By.CssSelector(".drawing-list .ng-arrow-wrapper");
    private By _byDuplicateAuditTrailForm = By.Id("duplicateAuditTrailForm");
    private By _byDuplicateButton = By.Id("duplicate");
    private By _byDuplicateTakeoffButton = By.Id("duplicateTakeoffButton");
    private By _byDuplicateMultipleItems = By.Id("btnDuplicateMultipleItems");
    private By _byDuplicateAllItems = By.CssSelector("div[aria-label=\"Select all\"]");
    private By _byEditAssemblyIcon = By.Id("editAssemblyDesignationOrTypical");
    private By _byEstimateAssembliesLink = By.Id("estimateAssembliesTakeoff");
    private By _byFavoritesLink = By.Id("favoritesTakeoff");
    private By _byFreeSpace = By.ClassName("dx-freespace-row");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byInput = By.CssSelector("dx-number-box[id='unlinedCellText'] input[role='spinbutton']");
    private By _byItemDescription = By.CssSelector("#auditTrailGrid [data-test-field='itemDescription']");
    private By _byLaborHrs = By.CssSelector("#auditTrailGrid [data-test-field='labor']");
    private By _byLaborUnit = By.CssSelector("#auditTrailGrid [data-test-field='laborQuantity']");
    private By _byLength = By.CssSelector("#auditTrailGrid [data-test-field='length']");
    private By _byLengthTextbox = By.CssSelector("#lengthInput .dx-texteditor-input");
    private By _byLibraryLink = By.Id("estimateTakeoffSearch");
    private By _byManufacturer = By.CssSelector("#auditTrailGrid [data-test-field='manufacturer']");
    private By _byModalDialogDeleteButton = By.CssSelector("#modalContainer #modalSubmit");

    //private By _byMoveScrollbar = By.CssSelector("#auditTrailGrid div[class='dx-scrollable-scroll'] div[class='dx-scrollable-scroll-content']");
    private By _byMoveScrollbar = By.CssSelector("div[class='dx-scrollable-scroll'] div[class='dx-scrollable-scroll-content']");

    private By _byNetPrice = By.CssSelector("#auditTrailGrid [data-test-field='netPrice']");
    private By _byNoData = By.CssSelector(".dx-datagrid-nodata > .nodatatext-content");
    private By _byOrigin = By.CssSelector("#auditTrailGrid [data-test-field='origin']");
    private By _byPhase = By.CssSelector("[data-test-field=\"workBreakdown3\"]");
    private By _byPrice = By.CssSelector("#auditTrailGrid [data-test-field='unitPrice']");
    private By _byPriceUnit = By.CssSelector("#auditTrailGrid [data-test-field='priceQuantity']");
    private By _byReplaceIcon = By.CssSelector("#auditTrailGrid #replace");

    //private By _byScrollBar = By.CssSelector("#auditTrailGrid div[class='dx-scrollable-scroll'] div[class='dx-scrollable-scroll-content']");
    private By _byScrollBar = By.CssSelector("#auditTrailGrid .dx-scrollable-scrollbar.dx-widget.dx-scrollbar-horizontal.dx-scrollbar-hoverable .dx-scrollable-scroll-content");

    private By _bySelectDrawingFromList = By.CssSelector("[aria-selected=false] .drawing-option-scale-value");
    private By _bySize = By.CssSelector("#auditTrailGrid [data-test-field='sizeString']");
    private By _bySource = By.CssSelector("#auditTrailGrid [data-test-field='catalog']");
    private By _bySystem = By.CssSelector("[data-test-field=\"workBreakdown2\"]");
    private By _byTotalLaborHrs = By.CssSelector("#auditTrailGrid [data-test-field=\"laborTotal\"]");
    private By _byTotalPrice = By.CssSelector("#auditTrailGrid [data-test-field=\"priceTotal\"]");
    private By _byWbsOption = By.CssSelector(".ng-dropdown-panel-items.scroll-host [aria-selected=\"false\"]");

    #endregion By elements

    #region methods

    public void ClickAssembliesLink() => ActionsHelper.Click(_byAssembliesLink);

    public void ClickAuditTrailLink() => ActionsHelper.Click(_byAuditTrailLink);

    public void ClickCustomItemsLink() => ActionsHelper.Click(_byCustomItemLink);

    public void ClickDuplicateButton() => ActionsHelper.Click(_byDuplicateButton);

    public void ClickDrawingOpenDropDown() => ActionsHelper.Click(_byDrawingOpenDropDown);

    public void ClickDrawingOption() => ActionsHelper.Click(_byDrawingOption);

    public void ClickDuplicateTakeoffButton() => ActionsHelper.Click(_byDuplicateTakeoffButton);

    public void ClickMultipleDuplicateButton() => ActionsHelper.Click(_byDuplicateMultipleItems);

    public void ClickEditAssemblyIcon() => ActionsHelper.Click(_byEditAssemblyIcon);

    public void ClickEstimateAssembliesLink() => ActionsHelper.Click(_byEstimateAssembliesLink);

    public void ClickFavoritesLink() => ActionsHelper.Click(_byFavoritesLink);

    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);

    public void ClickOnCountQuantity(int index) => ActionsHelper.Click(_byCount, index: index);

    public void ClickOnDeleteIcon() => ActionsHelper.Click(_byDeleteButton);

    public void ClickOnLengthQuantity(int index) => ActionsHelper.Click(_byLength, index: index);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byItemDescription, index: index);

    public void ClickOnModalDialogDeleteButton() => ActionsHelper.Click(_byModalDialogDeleteButton);

    public void ClickOnMultipleLineItem(int index) => ActionsHelper.ClickMultipleRows(_byItemDescription, index);

    public void ClickOnMultiDuplicateAllItems() => ActionsHelper.Click(_byDuplicateAllItems);

    public void ClickOnReplaceIcon() => ActionsHelper.Click(_byReplaceIcon);

    public void ClickScrollBar(int index) => ActionsHelper.Click(_byScrollBar, index: index);

    public void ClickWbsCell() => ActionsHelper.Click(_byArea);

    public void ClickWbsDropdown() => ActionsHelper.Click(_byDropdown);

    public void EnterCountForDuplicateAssembly(string quantity)
    {
      ActionsHelper.Clear(_byCountTextbox);
      ActionsHelper.SendKeys(_byCountTextbox, quantity);
    }

    public void EnterCountInCountQuantityTextbox(string data)
    {
      WaitHelper.WaitUntilElementIsVisible(_byCount);
      ActionsHelper.Click(_byCount);
      ActionsHelper.Clear(_byInput);
      ActionsHelper.SendKeys(_byInput, data + Keys.Enter);
      WaitHelper.PowerNap("large");
    }

    public void EnterLengthForDuplicateAssembly(string quantity)
    {
      ActionsHelper.Clear(_byLengthTextbox);
      ActionsHelper.SendKeys(_byLengthTextbox, quantity);
    }

    public void EnterLengthInCountQuantityTextbox(string data)
    {
      WaitHelper.WaitUntilElementIsVisible(_byLength);
      ActionsHelper.Click(_byLength);
      ActionsHelper.Clear(_byInput);
      ActionsHelper.SendKeys(_byInput, data + Keys.Enter);
      WaitHelper.PowerNap("large");
    }

    public void EnterNameForNewWbsTag(string data)
    {
      ActionsHelper.Click(_byAreaInputField);
      WaitHelper.WaitUntilElementIsVisible(_byCreateNewAreaTag);
      ActionsHelper.Click(_byCreateNewAreaTag);

      const int maxRetries = 5;
      int retryCount = 0;
      bool success = false;

      while (!success && retryCount < maxRetries)
      {
        WaitHelper.WaitUntilElementIsVisible(_byCreateNewTagInputField);
        ActionsHelper.SendKeys(_byCreateNewTagInputField, data);

        if (ActionsHelper.ReturnAttributeValue(_byCreateNewTagInputField, "value") == data)
        {
          success = true;
        }
        else
        {
          retryCount++;
        }

        if (retryCount < maxRetries)
        {
          WaitHelper.PowerNap("large");
        }
      }
      ActionsHelper.Click(_byCreateNewAreaTagButton);
    }

    public void FilterDrawing(string drawingName)
    {
      WaitHelper.WaitUntilElementIsVisible(_byDrawingInput);
      ActionsHelper.Click(_byDrawingInput);
      ActionsHelper.SendKeys(_byDrawingInput, drawingName + Keys.Enter);
    }

    public void FilterWBS(string wbs)
    {
      WaitHelper.WaitUntilElementIsVisible(_byAreaInputField);
      ActionsHelper.Click(_byAreaInputField);
      ActionsHelper.SendKeys(_byAreaFilter, wbs + Keys.Enter);
      WaitHelper.PowerNap("large");
    }

    public bool IsAuditTrailLinkDisplayed() => ActionsHelper.IsElementVisible(_byAuditTrailLink);

    public void IsCountFieldEnabled() => ActionsHelper.IsElementEnabled(_byCount, Times.FIVE_SECONDS);

    public bool IsDuplicateItemPanelDisplayed() => ActionsHelper.IsElementVisible(_byDuplicateAuditTrailForm, Times.THREE_SECONDS);

    public bool IsGreenToastDisplayed() => ActionsHelper.IsElementDisplayed(_byGreenToastMessage, Times.THREE_SECONDS);

    public void IsLengthFieldEnabled() => ActionsHelper.IsElementEnabled(_byLength, Times.FIVE_SECONDS);

    public void MoveSummaryScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byMoveScrollbar, coords);

    public void MoveSummaryScrollbarToLeft(int[] coords) => ActionsHelper.MoveScrollbarToLeft(_byMoveScrollbar, coords);

    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byItemDescription, Times.TEN_SECONDS);

    public string ReturnTextForArea(int index) => ActionsHelper.ReturnText(_byArea, index: index);

    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);

    public string ReturnTextForCount(int index) => ActionsHelper.ReturnText(_byCount, index: index);

    public string ReturnTextForDiscountMultiplier(int index) => ActionsHelper.ReturnText(_byDiscountMultiplier, index: index);

    public string ReturnTextForDrawing(int index) => ActionsHelper.ReturnText(_byDrawing, index: index);

    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);

    public string ReturnTextForLaborHrs(int index) => ActionsHelper.ReturnText(_byLaborHrs, index: index);

    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_byLaborUnit, index: index);

    public string ReturnTextForLength(int index) => ActionsHelper.ReturnText(_byLength, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public string ReturnTextForNetPrice(int index) => ActionsHelper.ReturnText(_byNetPrice, index: index);

    public string ReturnTextForNoData() => ActionsHelper.ReturnText(_byNoData);

    public string ReturnTextForOrigin(int index) => ActionsHelper.ReturnText(_byOrigin, index: index);

    public string ReturnTextForPhase(int index) => ActionsHelper.ReturnText(_byPhase, index: index);

    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_byPrice, index: index);

    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_byPriceUnit, index: index);

    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_bySize, index: index);

    public string ReturnTextForSource(int index) => ActionsHelper.ReturnText(_bySource, index: index);

    public string ReturnTextForSystem(int index) => ActionsHelper.ReturnText(_bySystem, index: index);

    public string ReturnTextForTotalLaborHrs(int index) => ActionsHelper.ReturnText(_byTotalLaborHrs, index: index);

    public string ReturnTextForTotalPrice(int index) => ActionsHelper.ReturnText(_byTotalPrice, index: index);

    public void SelectDrawingFromDuplicatePanelList(string drawingScale)
    {
      WaitHelper.WaitUntilElementIsVisible(_byDrawingListDropDown);
      ActionsHelper.Click(_byDrawingListDropDown);
      ActionsHelper.ClickOnEqualText(_bySelectDrawingFromList, drawingScale);
    }

    public void SelectWbs(string wbs)
    {
      WaitHelper.PowerNap("xlarge");
      // Selects the Work Breakdown cell
      ClickWbsCell();
      WaitHelper.PowerNap("small");
      // Opens the wbs dropdown
      ClickWbsDropdown();

      ActionsHelper.ClickOnEqualText(_byWbsOption, wbs);
      // Defocus WBS column
      ActionsHelper.Click(_byFreeSpace);
    }

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byGreenToastMessage, toastmessage);

    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);

    public void WaitForCountFieldToBeVisible() => WaitHelper.WaitUntilElementIsClickable(_byCount);

    public void WaitForDeleteIconToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsClickable(_byDeleteButton);

    public void WaitForDrawingListDropdownOnDuplaicteToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byDrawingListDropDown);

    public void WaitForDuplicateButtonToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsClickable(_byDuplicateMultipleItems);

    public void WaitForEditAssemblyIconToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsClickable(_byEditAssemblyIcon);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForItemDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitForLengthFieldToBeVisible() => WaitHelper.WaitUntilElementIsClickable(_byLength);

    public void WaitForNoDataTextToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoData);

    public void WaitForReplaceIconToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsClickable(_byReplaceIcon);

    public void WaitForAuditTrailToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAuditTrailLink);

    public void ClickOnMultipleLineItemByIndex(List<int> index) => ActionsHelper.ClickRowsByIndex(_byItemDescription, index);

    #endregion methods
  }
}
