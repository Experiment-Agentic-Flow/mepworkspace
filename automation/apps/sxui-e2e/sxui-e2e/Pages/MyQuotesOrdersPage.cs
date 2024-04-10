using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class MyQuotesOrdersPage : BasePageModel
  {
    public MyQuotesOrdersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBOMNameHeader = By.CssSelector("[data-test-header='bomName']");
    private By _byERPSyncStatusHeader = By.CssSelector("[data-test-header='erpSyncStatus.value']");
    private By _byLastModifiedHeader = By.CssSelector("[data-test-header='lastModifiedDate']");
    private By _byNoDataMessage = By.CssSelector(".dx-datagrid-nodata");
    private By _byOrderNumber = By.CssSelector(".dx-datagrid-search-text");
    private By _byOrderRow = By.CssSelector("div[data-test-field=number]");
    private By _byProjectNameHeader = By.CssSelector("[data-test-header='projectName']");
    private By _byQuoteOrderHeader = By.CssSelector("[data-test-header='number']");
    private By _byQuoteOrderNumber = By.CssSelector(".dx-datagrid-rowsview a");
    private By _byRequiredByDateHeader = By.CssSelector("[data-test-header='requiredByDate']");
    private By _byScrollbar = By.CssSelector("[class='dx-scrollable-scroll-content']");
    private By _bySearchBox = By.CssSelector(".dx-texteditor-input");
    private By _byStatusHeader = By.CssSelector("[data-test-header='status.value']");
    private By _bySupplierHeader = By.CssSelector("[data-test-header='supplier']");
    private By _byTotalCostHeader = By.CssSelector("[data-test-header='totalCost']");
    private By _byTotalQuantityHeader = By.CssSelector("[data-test-header='totalQuantity']");
    private By _byTypeHeader = By.CssSelector("[data-test-header='phaseType']");

    #endregion By Locators

    #region Methods

    public void ClickOrderNumber() => ActionsHelper.Click(_byOrderRow, index: 0);

    public void ClickSearchBox() => ActionsHelper.Click(_bySearchBox);

    public void EnterOrderNumber(string OrderNumber) => ActionsHelper.SendKeys(_bySearchBox, OrderNumber);

    public void MoveScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public string ReturnBOMNameHeader() => ActionsHelper.ReturnText(_byBOMNameHeader);

    public string ReturnERPSyncStatusHeader() => ActionsHelper.ReturnText(_byERPSyncStatusHeader);

    public string ReturnLastModifiedHeader() => ActionsHelper.ReturnText(_byLastModifiedHeader);

    public string ReturnNoDataMessage() => ActionsHelper.ReturnText(_byNoDataMessage);

    public int ReturnOrderCount() => ActionsHelper.ReturnCount(_byOrderRow, Times.FIVE_SECONDS);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber, index: 0);

    public string ReturnProjectNameHeader() => ActionsHelper.ReturnText(_byProjectNameHeader);

    public string ReturnQuoteOrderHeader() => ActionsHelper.ReturnText(_byQuoteOrderHeader);

    public string ReturnQuoteOrderNum(int index = 1) => ActionsHelper.ReturnText(_byQuoteOrderNumber, index: index);
    public string ReturnRequiredByDateHeader() => ActionsHelper.ReturnText(_byRequiredByDateHeader);

    public string ReturnStatusHeader() => ActionsHelper.ReturnText(_byStatusHeader);

    public string ReturnSupplierHeader() => ActionsHelper.ReturnText(_bySupplierHeader);

    public string ReturnTotalCostHeader() => ActionsHelper.ReturnText(_byTotalCostHeader);

    public string ReturnTotalQuantityHeader() => ActionsHelper.ReturnText(_byTotalQuantityHeader);

    public string ReturnTypeHeader() => ActionsHelper.ReturnText(_byTypeHeader);

    public void WaitUntilOrderNumberIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byOrderRow);

    public void WaitUntilSearchedOrderNumberVisible() => WaitHelper.WaitUntilElementIsVisible(_byOrderNumber);

    #endregion Methods
  }
}
