using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public sealed class OrderSteps
  {    
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;  
    private Spinners _spinner;

    public string expectedOrder;
    public int numberOfOrders;

    public OrderSteps(MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, Spinners spinner)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;   
      _spinner = spinner;     
    }

    [When(@"the user creates an order")]
    public void WhenTheUserCreatesAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();      
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.ClickMyOrdersButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _myOrdersPage.ClickSearchBox();
      _myOrdersPage.EnterOrderNumber(expectedOrder);
    }

    [Then(@"the order is created")]
    public void ThenTheOrderIsCreated()
    {
      Assert.Equal(expectedOrder, _myOrdersPage.ReturnOrderNumber());
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      _orderHelper.SendOrder();          
    }

    [Then(@"the order is submitted")]
    public void ThenTheOrderIsSubmitted()
    {
      var orderStatus = _orderDetailPage.ReturnOrderStatus();
      Assert.Equal("Submitted", orderStatus);
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      _orderHelper.SetupOrder("digital");
      _orderHelper.SendOrder();
    }

    [Then(@"the digital order is submitted")]
    public void ThenTheDigitalOrderIsSubmitted()
    {
      var orderStatus = _orderDetailPage.ReturnDigitalOrderStatus();
      Assert.Equal("Submitted", orderStatus);
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user deletes an order")]
    public void WhenTheUserDeletesAnOrder()
    {
      _orderHelper.SetupOrder("manual");     
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.ClickMyOrdersButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is deleted")]
    public void ThenTheOrderIsDeleted()
    {
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];      
      Assert.Equal(message.NoDataMessage, _myOrdersPage.ReturnNoDataMessage());
    }
  }
}
