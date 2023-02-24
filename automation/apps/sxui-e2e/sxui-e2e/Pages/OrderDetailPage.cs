using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class OrderDetailPage : BasePageModel
  {
    public OrderDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators
    
    private By _byMyOrdersButton = By.Id("menuMyOrders");
    private By _byOrderNumber = By.Id("purchaseOrderNumber");
    private By _bySaveButton = By.Id("saveOrderButton");

    #endregion

    #region Methods

    public void ClickMyOrdersButton() => ActionsHelper.Click(_byMyOrdersButton);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public string ReturnOrderNumber() => ActionsHelper.ReturnText(_byOrderNumber);

    #endregion

  }
}
