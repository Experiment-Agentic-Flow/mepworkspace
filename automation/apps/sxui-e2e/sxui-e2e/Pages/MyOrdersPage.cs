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

    private By _byPONumber = By.ClassName("dx-datagrid-search-text");   
    private By _bySearchBox = By.ClassName("dx-texteditor-input");

    #endregion

    #region Methods

    public void ClickSearchBox() => ActionsHelper.Click(_bySearchBox);

    public void EnterPONumber(string PONumber) => ActionsHelper.SendKeys(_bySearchBox, PONumber);

    public string ReturnPONumber() => ActionsHelper.ReturnText(_byPONumber, index: 0);

    #endregion

  }
}
