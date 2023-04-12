using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class MyOrdersPage : BasePageModel
  { 

    public MyOrdersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byNoDataMessage = By.CssSelector(".dx-datagrid-nodata");
    private By _byOrderNumber = By.CssSelector(".dx-datagrid-search-text");
    private By _byOrderRow = By.CssSelector("div[data-test-field=number]");
    private By _bySearchBox = By.CssSelector(".dx-texteditor-input");

    #endregion

    #region Methods

    public void ClickOrderNumber() => ActionsHelper.Click(_byOrderRow, index: 0);

    public void ClickSearchBox() => ActionsHelper.Click(_bySearchBox);

    public void EnterOrderNumber(string OrderNumber) => ActionsHelper.SendKeys(_bySearchBox, OrderNumber);

    public string ReturnNoDataMessage() => ActionsHelper.ReturnText(_byNoDataMessage);       

    public int ReturnOrderCount() => ActionsHelper.ReturnCount(_byOrderRow, Times.FIVE_SECONDS);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber, index: 0);

    public void WaitUntilSearchedOrderNumberVisible() => WaitHelper.WaitUntilElementIsVisible(_byOrderNumber);

    public void WaitUntilOrderNumberIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byOrderRow);

    #endregion

  }
}
