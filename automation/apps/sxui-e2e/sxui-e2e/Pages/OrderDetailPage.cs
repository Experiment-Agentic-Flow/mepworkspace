using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace sxui_e2e.Pages
{
  public class OrderDetailPage : BasePageModel
  {
    public OrderDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBackLink = By.Id("backToPreviousPage");
    private By _byMyOrdersButton = By.Id("menuMyOrders");   
    private By _byPONumber = By.Id("purchaseOrderNumber");        
    private By _bySaveButton = By.Id("saveOrderButton");

    #endregion

    #region Methods
    
    public void ClickBackLink() => ActionsHelper.Click(_byBackLink);

    public void ClickMyOrdersButton() => ActionsHelper.Click(_byMyOrdersButton);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public string ReturnPONumber() => ActionsHelper.ReturnText(_byPONumber);

    public void WaitUntilPONumberVisible() => WaitHelper.WaitUntilElementIsVisible(_byPONumber);

    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);

    #endregion

  }
}
