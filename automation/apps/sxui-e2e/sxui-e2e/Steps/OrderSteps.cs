using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace sxui_e2e.Steps
{
  [Binding]
  public class OrderSteps
  {
    private ITestOutputHelper _outputHelper;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private Spinners _spinner;
    private OrderFieldsData _orderFieldsData;

    public string actualDate;
    public string expectedOrder;
    public int numberOfOrders;

    public OrderSteps(ITestOutputHelper outputHelper, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderFieldsData orderFieldsData, OrderHelper orderHelper, Spinners spinner)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderFieldsData = orderFieldsData;
      _orderHelper = orderHelper;
      _outputHelper = outputHelper;
      _spinner = spinner;
    }

    [When(@"the user creates an order")]
    public void WhenTheUserCreatesAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndFindOrder(expectedOrder);  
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
      _orderHelper.SaveAndGoToOrders();
      _orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is deleted")]
    public void ThenTheOrderIsDeleted()
    {
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];      
      Assert.Equal(message.NoDataMessage, _myOrdersPage.ReturnNoDataMessage());
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _outputHelper.WriteLine("Expected Order = " + expectedOrder);
      _orderHelper.SaveAndFindOrder(expectedOrder);
      _outputHelper.WriteLine("save and found order");
      _myOrdersPage.ClickOrderNumber();
      _outputHelper.WriteLine("Opened order back up and ready to edit");
      _orderHelper.EditOrder();
      _outputHelper.WriteLine("order has been edited");
      _orderHelper.SaveAndFindOrder(expectedOrder);
      _myOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    [Then(@"the order is edited")]
    public void ThenTheOrderIsEdited()
    {     
      var attributeValue = "value";
      actualDate = _orderDetailPage.ReturnRequiredByDate(attributeValue);
      _outputHelper.WriteLine("Actual Date = " + actualDate);      
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[1];
      Assert.Equal(_orderFieldsData.RequiredDate, actualDate);
      _orderHelper.DeleteAllOrders();
    }
  }
}
