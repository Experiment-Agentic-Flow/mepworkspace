using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.AuditTrail
{
  public class AuditTrailPage : BasePageModel
  {
    private WaitHelper _waitHelper;
    public AuditTrailPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _waitHelper = new WaitHelper(webDriverManager);
    }

    // By elements
    private By _byCusomItemLink = By.Id("estimateTakeoffCustomItem");
    private By _byCatalogNumber = By.CssSelector("[data-test-field=\"catalogNumber\"]");
    private By _byCount = By.CssSelector("[data-test-field=\"count\"]");
    private By _byDiscountMultiplier = By.CssSelector("[data-test-field=\"discountMultiplier\"]");
    private By _byDrawing = By.CssSelector("[data-test-field=\"drawingId\"]");
    private By _byItemDescription = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _byLaborHrs = By.CssSelector("[data-test-field=\"labor\"]");
    private By _byLength = By.CssSelector("[data-test-field=\"length\"]");
    private By _byNetPrice = By.CssSelector("[data-test-field=\"netPrice\"]");
    private By _byNoData = By.Id("noDataSpan");
    private By _byOrigin = By.CssSelector("[data-test-field=\"origin\"]");
    private By _byPrice = By.CssSelector("[data-test-field=\"unitPrice\"]");
    private By _byPriceLaborUnit = By.CssSelector("[data-test-field=\"priceLaborUnit\"]");
    private By _byQuantity = By.CssSelector("[data-test-field=\"quantity\"]");
    private By _bySize = By.CssSelector("[data-test-field=\"sizeString\"]");
    private By _bySource = By.CssSelector("[data-test-field=\"catalog\"]");
    private By _byTotalLaborHrs = By.CssSelector("[data-test-field=\"laborTotal\"]");
    private By _byTotalPrice = By.CssSelector("[data-test-field=\"priceTotal\"]");
    private By _byWorkBreakdown = By.CssSelector("[data-test-field=\"workBreakdown1\"]");
    private By _byPriceUnit = By.CssSelector("[data-test-field=\"priceQuantity\"]");
    private By _byLaborUnit = By.CssSelector("[data-test-field=\"laborQuantity\"]");
    private By _byRowSelector = By.CssSelector(".row-selector.read-only-cell");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byGreenToastMessage = By.Id("dx-toast-message");

    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allCatalogNumbers => WebDriver.FindElements(_byCatalogNumber);
    private IReadOnlyCollection<IWebElement> _allCounts => WebDriver.FindElements(_byCount);
    private IReadOnlyCollection<IWebElement> _allDiscountMultipliers => WebDriver.FindElements(_byDiscountMultiplier);
    private IReadOnlyCollection<IWebElement> _allDrawings => WebDriver.FindElements(_byDrawing);
    private IReadOnlyCollection<IWebElement> _allItemDescriptions => WebDriver.FindElements(_byItemDescription);
    private IReadOnlyCollection<IWebElement> _allLaborHrs => WebDriver.FindElements(_byLaborHrs);
    private IReadOnlyCollection<IWebElement> _allLengths => WebDriver.FindElements(_byLength);
    private IReadOnlyCollection<IWebElement> _allNetPrices => WebDriver.FindElements(_byNetPrice);
    private IReadOnlyCollection<IWebElement> _allOrigins => WebDriver.FindElements(_byOrigin);
    private IReadOnlyCollection<IWebElement> _allPrices => WebDriver.FindElements(_byPrice);
    private IReadOnlyCollection<IWebElement> _allPriceLaborUnits => WebDriver.FindElements(_byPriceLaborUnit);
    private IReadOnlyCollection<IWebElement> _allQuantities => WebDriver.FindElements(_byQuantity);
    private IReadOnlyCollection<IWebElement> _allSizes => WebDriver.FindElements(_bySize);
    private IReadOnlyCollection<IWebElement> _allSources => WebDriver.FindElements(_bySource);
    private IReadOnlyCollection<IWebElement> _allTotalLaborHrs => WebDriver.FindElements(_byTotalLaborHrs);
    private IReadOnlyCollection<IWebElement> _allTotalPrice => WebDriver.FindElements(_byTotalPrice);
    private IReadOnlyCollection<IWebElement> _allWorkBreakdowns => WebDriver.FindElements(_byWorkBreakdown);
    private IReadOnlyCollection<IWebElement> _allPriceUnits => WebDriver.FindElements(_byPriceUnit);
    private IReadOnlyCollection<IWebElement> _allLaborUnits => WebDriver.FindElements(_byLaborUnit);
    
    // IWebElement elements
    private IWebElement _customItemsLink => WebDriver.FindElement(_byCusomItemLink);
    private IWebElement _noDataText => WebDriver.FindElement(_byNoData);
    private IWebElement _deleteButton => WebDriver.FindElement(_byDeleteButton);

    //Grid Locators
    private IWebElement _auditTrailGrid => WebDriver.FindElement(By.Id("auditTrailGrid"));
    private By _byAuditTrailDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    private IWebElement _auditTrailDataTable => _auditTrailGrid.FindElement(_byAuditTrailDataTable);
    private By _byAllRowsInAuditTrailGrid = By.TagName("tr");
    private IReadOnlyCollection<IWebElement> _allRowsInAuditTrailGrid => _auditTrailDataTable.FindElements(_byAllRowsInAuditTrailGrid);
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private IReadOnlyCollection<IWebElement> _allRowSelectors => _auditTrailDataTable.FindElements(_byRowSelector);
   
    // methods    
    public void ClickCustomItemsLink()
    {
      ActionsHelper.Click(_byCusomItemLink);
    }
    
    public string ReturnTextForCatalogNumber(int index) => ActionsHelper.ReturnText(_allCatalogNumbers.ElementAt(index), _byCatalogNumber);

    public string ReturnTextForCount(int index) => ActionsHelper.ReturnText(_allCounts.ElementAt(index), _byCount);

    public string ReturnTextForDiscountMultiplier(int index) => ActionsHelper.ReturnText(_allDiscountMultipliers.ElementAt(index), _byDiscountMultiplier);

    public string ReturnTextForDrawing(int index) => ActionsHelper.ReturnText(_allDrawings.ElementAt(index), _byDrawing);

    public string ReturnTextForItemDescription(int index) => ActionsHelper.ReturnText(_allItemDescriptions.ElementAt(index), _byItemDescription);

    public string ReturnTextForLaborHrs(int index) => ActionsHelper.ReturnText(_allLaborHrs.ElementAt(index), _byLaborHrs);

    public string ReturnTextForLength(int index) => ActionsHelper.ReturnText(_allLengths.ElementAt(index), _byLength);

    public string ReturnTextForNetPrice(int index) => ActionsHelper.ReturnText(_allNetPrices.ElementAt(index), _byNetPrice);

    public string ReturnTextForNoData() => ActionsHelper.ReturnText(_noDataText, _byNoData);

    public string ReturnTextForOrigin(int index) => ActionsHelper.ReturnText(_allOrigins.ElementAt(index), _byOrigin);

    public string ReturnTextForPrice(int index) => ActionsHelper.ReturnText(_allPrices.ElementAt(index), _byPrice);

    public string ReturnTextForPriceLaborUnit(int index) => ActionsHelper.ReturnText(_allPriceLaborUnits.ElementAt(index), _byPriceLaborUnit);

    public string ReturnTextForQuantity(int index) => ActionsHelper.ReturnText(_allQuantities.ElementAt(index), _byQuantity);

    public string ReturnTextForSize(int index) => ActionsHelper.ReturnText(_allSizes.ElementAt(index), _bySize);

    public string ReturnTextForSource(int index) => ActionsHelper.ReturnText(_allSources.ElementAt(index), _bySource);

    public string ReturnTextForTotalLaborHrs(int index) => ActionsHelper.ReturnText(_allTotalLaborHrs.ElementAt(index), _byTotalLaborHrs);

    public string ReturnTextForTotalPrice(int index) => ActionsHelper.ReturnText(_allTotalPrice.ElementAt(index), _byTotalPrice);

    public string ReturnTextForWorkBreakdown(int index) => ActionsHelper.ReturnText(_allWorkBreakdowns.ElementAt(index), _byWorkBreakdown);    

    public string ReturnTextForPriceUnit(int index) => ActionsHelper.ReturnText(_allPriceUnits.ElementAt(index), _byPriceUnit);

    public string ReturnTextForLaborUnit(int index) => ActionsHelper.ReturnText(_allLaborUnits.ElementAt(index), _byLaborUnit);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_allRowSelectors.ElementAt(index));

    public void ClickOnDeleteIcon() => ActionsHelper.Click(_deleteButton);

    public int ReturnNoOfRowsInGrid() => _allRowsInAuditTrailGrid.Count-1;

    public void WaitForCatalogNumberHeaderToBeVisible() => _waitHelper.WaitUntilElementIsVisible(_byCatalogNumber);

    public void WaitForDeleteIconToBeClickableAndVisible() => _waitHelper.WaitUntilElementIsVisibleAndClickable(_byDeleteButton);

    public void WaitForNotDataTextToBeVisible() => _waitHelper.WaitUntilElementIsVisible(_byNoData);

    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);
    
  }
}
