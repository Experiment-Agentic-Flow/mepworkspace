using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;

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
    private By _byTypicalNameTextbox = By.Id("typicalsName");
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

    #endregion By locators

    #region methods
    public void ClickTypicalIcon() => ActionsHelper.Click(_byTypicalIcon);
    public void ClickCreateTypicalButton() => ActionsHelper.Click(_byCreateTypicalButton);
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void EnterTypicalName(string typicalName)
    {
      // Click the input field to ensure focus
      ActionsHelper.Click(_byTypicalNameTextbox);

      // Wait for the input field to be clickable
      WebDriverWait wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(10));
      IWebElement inputField = wait.Until(ExpectedConditions.ElementToBeClickable(_byTypicalNameTextbox));

      // Send keys to the input field through JavaScript
      IJavaScriptExecutor js = (IJavaScriptExecutor)WebDriver;
      js.ExecuteScript("arguments[0].value='" + typicalName + "';", inputField);
      js.ExecuteScript("arguments[0].dispatchEvent(new Event('input', { bubbles: true }));", inputField);
      js.ExecuteScript("arguments[0].dispatchEvent(new Event('change', { bubbles: true }));", inputField);

      WaitHelper.PowerNap("xlarge");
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

    #endregion methods
  }
}
