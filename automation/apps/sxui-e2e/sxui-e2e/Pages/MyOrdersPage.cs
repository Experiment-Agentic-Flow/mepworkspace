using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class MyOrdersPage : BasePageModel
  { 

    public MyOrdersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byOrderNumber = By.ClassName("dx-datagrid-search-text");
    private By _bySearchBox = By.ClassName("dx-texteditor-input");

    #endregion

    #region Methods

    public void ClickSearchBox() => ActionsHelper.Click(_bySearchBox);

    public void EnterOrderNumber(string OrderNumber) => ActionsHelper.SendKeys(_bySearchBox, OrderNumber);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber, index: 0);

    #endregion

  }
}
