using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Typicals
{
  public class TypicalsPage : BasePageModel
  {
    public TypicalsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byTypicalIcon = By.Id("dropDownIconButton");
    private By _byCreateTypicalButton = By.Id("createTypicalButton");
    private By _byTypicalNameTextbox = By.CssSelector("#manageTypicalsForm #typicalsName");
    private By _byCreateButton = By.Id("btnCreateTypicals");
    public By _byItemDescription = By.CssSelector("#typicalItemsSection [data-test-field='itemDescription']");
    private By _byDeleteIcon = By.CssSelector("#typicalItemsSection #deleteButton");
    private By _byCancelButton = By.Id("btnCancelNewTypicals");
    private By _bySmallSpinnerInTypicalDropdown = By.ClassName("dx-scrollview-scrollbottom-indicator");
    private By _byCatalogNumber = By.CssSelector("#typicalItemsGrid [data-test-field=\"catalogNumber\"]");
    private By _bySize = By.CssSelector("#typicalItemsGrid [data-test-field=\"sizeString\"]");
    private By _byDrawing = By.CssSelector("#typicalItemsGrid [data-test-field='drawingId']");
    private By _byManufacturer = By.CssSelector("#typicalItemsGrid [data-test-field='manufacturer']");
    private By _byCount = By.CssSelector("#typicalItemsGrid [data-test-field='count']");
    private By _byLength = By.CssSelector("#typicalItemsGrid [data-test-field='length']");
    private By _byArea = By.CssSelector("#typicalItemsGrid [data-test-field=\"workBreakdown4\"]");
    private By _byPrice = By.CssSelector("#typicalItemsGrid [data-test-field='unitPrice']");
    private By _byDiscountMultiplier = By.CssSelector("#typicalItemsGrid [data-test-field='discountMultiplier']");
    private By _byNetPrice = By.CssSelector("#typicalItemsGrid [data-test-field='netPrice']");
    private By _byLaborHrs = By.CssSelector("#typicalItemsGrid [data-test-field='labor']");
    private By _byPriceUnit = By.CssSelector("#typicalItemsGrid [data-test-field='priceQuantity']");
    private By _byLaborUnit = By.CssSelector("#typicalItemsGrid [data-test-field='laborQuantity']");
    private By _byTotalLaborHrs = By.CssSelector("#typicalItemsGrid [data-test-field=\"laborTotal\"]");
    private By _byTotalPrice = By.CssSelector("#typicalItemsGrid [data-test-field=\"priceTotal\"]");
    private By _byOrigin = By.CssSelector("#typicalItemsGrid [data-test-field='origin']");
    private By _bySource = By.CssSelector("#typicalItemsGrid [data-test-field='catalog']");
    private By _byWorkBreakdownCategoryDropdown = By.Id("workBreakdown");
    private By _byWorkBreakdownCategoryOptions = By.CssSelector(".ng-dropdown-panel.work-breakdown.ng-select-bottom .ng-option");
    private By _byWbsTagName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byWbsTagQuantity = By.CssSelector("[data-test-field=\"quantity\"]");
    private By _byWbsGrid = By.Id("typicalWbsGrid");
    public By _byQuantityInputBox = By.CssSelector(".dx-bordered-bottom-view .dx-texteditor-input");
    public By _byExistingTypicals = By.CssSelector(".dx-list-items .typicalItem");
    public By _byEditTypicalIcon = By.Id("editAssemblyDesignationOrTypical");
    private By _byItemsGrid = By.Id("typicalItemsGrid");
    private By _byScrollBar = By.CssSelector("#typicalItemsGrid .dx-scrollable-scrollbar.dx-widget.dx-scrollbar-horizontal.dx-scrollbar-hoverable .dx-scrollable-scroll-content");
    private By _byMoveScrollbar = By.CssSelector("div[class='dx-scrollable-scroll'] div[class='dx-scrollable-scroll-content']");
    private By _bySaveButton = By.Id("btnCreateTypicals");
    private By _byEditTypicalNameTextbox = By.CssSelector("#manageTypicalsForm #typicalsName");
    private By _bySelectedWbsCategory = By.CssSelector("#workBreakdown .ng-value-label");
    private By _byNoItemsPlaceholder = By.CssSelector("#mepAccordion #sectionContentsTemplate .noitems-content > h1");
    #endregion By locators

    #region methods
    public void ClickTypicalIcon() => ActionsHelper.Click(_byTypicalIcon);
    public void ClickCreateTypicalButton() => ActionsHelper.Click(_byCreateTypicalButton);
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void EnterTypicalName(string typicalName)
    {
      ActionsHelper.Click(_byTypicalNameTextbox);
      ActionsHelper.SendKeys(_byTypicalNameTextbox, Keys.Control + typicalName);
    }
    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byItemDescription, index: index);
    public void ClickOnDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);
    public void WaitForSmallSpinnerInTypicalDropdownToBeInvisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsInvisible(_bySmallSpinnerInTypicalDropdown, maxWaitMs);
    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_byCatalogNumber, index: index);
    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);
    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_bySize, index: index);
    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);
    public string ReturnTextForDrawing(int index) => ActionsHelper.ReturnText(_byDrawing, index: index);
    public string ReturnTextForCount(int index) => ActionsHelper.ReturnText(_byCount, index: index);
    public string ReturnTextForLength(int index) => ActionsHelper.ReturnText(_byLength, index: index);
    public string ReturnTextForArea(int index) => ActionsHelper.ReturnText(_byArea, index: index);
    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_byPrice, index: index);
    public string ReturnTextForDiscountMultiplier(int index) => ActionsHelper.ReturnText(_byDiscountMultiplier, index: index);
    public string ReturnTextForNetPrice(int index) => ActionsHelper.ReturnText(_byNetPrice, index: index);
    public string ReturnTextForLaborHrs(int index) => ActionsHelper.ReturnText(_byLaborHrs, index: index);
    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_byPriceUnit, index: index);
    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_byLaborUnit, index: index);
    public string ReturnTextForTotalLaborHrs(int index) => ActionsHelper.ReturnText(_byTotalLaborHrs, index: index);
    public string ReturnTextForTotalPrice(int index) => ActionsHelper.ReturnText(_byTotalPrice, index: index);
    public string ReturnTextForOrigin(int index) => ActionsHelper.ReturnText(_byOrigin, index: index);
    public string ReturnTextForSource(int index) => ActionsHelper.ReturnText(_bySource, index: index);
    public void SelectWBSCategory(string categoryName)
    {
      ClickSelectWorkBreakdownDropdown();
      ActionsHelper.ClickOnEqualText(_byWorkBreakdownCategoryOptions, categoryName);
    }
    public void ClickSelectWorkBreakdownDropdown() => ActionsHelper.Click(_byWorkBreakdownCategoryDropdown);
    public bool IsWBSTagDisplayed(string wbsTag) => ActionsHelper.IsElementDisplayed(By.CssSelector("[title='" + wbsTag + "']"));
    public void EnterQuantityForWbsTag(string wbsTag,string quantity)
    {
      List<string> _wbsTagNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byWbsTagName);
      int index = _wbsTagNames.FindIndex(listElement => listElement.Contains(wbsTag));
      WaitHelper.WaitUntilElementIsClickable(_byWbsTagQuantity, Times.MINUTE);
      ActionsHelper.Click(_byWbsTagQuantity,index);
      ActionsHelper.SendKeys(_byQuantityInputBox, quantity + Keys.Tab);
    }
    public void WaitForWbsGridToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_byWbsGrid, maxWaitMs);
    public void ClickOnExistingTypicalFromList(string typicalName)
    {
      ActionsHelper.MoveToElement(_byExistingTypicals);
      ActionsHelper.ClickOnListOfElements(_byExistingTypicals, typicalName);
    }
    public void ClickEditTypicalIcon() => ActionsHelper.Click(_byEditTypicalIcon);
    public void WaitForItemsGridToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_byItemsGrid, maxWaitMs);
    public void ClickScrollBar(int index) => ActionsHelper.Click(_byScrollBar, index: index);
    public void MoveSummaryScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byMoveScrollbar, coords);
    public void MoveSummaryScrollbarToLeft(int[] coords) => ActionsHelper.MoveScrollbarToLeft(_byMoveScrollbar, coords);
    public void EditTypicalName(string typicalName)
    {
      ActionsHelper.Click(_byEditTypicalNameTextbox);
      ActionsHelper.PressEndKey();
      ActionsHelper.Clear(_byEditTypicalNameTextbox);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byEditTypicalNameTextbox);
      ActionsHelper.SendKeys(_byEditTypicalNameTextbox, typicalName);
    }
    public void ClickSaveTypicalButton() => ActionsHelper.Click(_bySaveButton);
    public string ReturnTypicalName()
    {
      string typicalName = ActionsHelper.ReturnAttributeValue(_byEditTypicalNameTextbox,"value");
      return typicalName;
    }
    public string ReturnSelectedWbsCategory()
    {
      string selectedWbsCategory = ActionsHelper.ReturnText(_bySelectedWbsCategory);
      return selectedWbsCategory;
    }
    public string ReturnQuantityForWbsTag(string wbsTag)
    {
      List<string> _wbsTagNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byWbsTagName);
      int index = _wbsTagNames.FindIndex(listElement => listElement.Contains(wbsTag));
      string wbsTagQuantity = ActionsHelper.ReturnText(_byWbsTagQuantity, index);
      return wbsTagQuantity;
    }
    public void ClickOnMultipleLineItem(int index) => ActionsHelper.ClickMultipleRows(_byItemDescription, index);
    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byItemDescription, Times.TEN_SECONDS);
    public bool IsNoItemsTextInGridDisplayed() => ActionsHelper.IsElementTextPresent(_byNoItemsPlaceholder, "There are no Items to Display");
    public void WaitForCancelButtonToBeClickable(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsClickable(_byCancelButton, maxWaitMs);
    public void WaitFotSaveButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);
    public void WaitForEditTypicalNameToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditTypicalNameTextbox);
    public void WaitUntilEditTypicalIconIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditTypicalIcon);
    public void ClickOnMultipleLineItemByIndex(List<int> index) => ActionsHelper.ClickRowsByIndex(_byItemDescription, index);

    #endregion methods
  }
}
