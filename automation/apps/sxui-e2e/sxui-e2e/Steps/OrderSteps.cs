using System;
using System.Collections.Generic;
using System.IO;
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
    public string actualDate;
    public string expectedOrder;
    public string initialQuantity;
    public string newQuantity;
    public int numberOfOrders;
    public decimal numericInitialQuantity;
    public decimal numericNewQuantity;
    public int previousItemCount;
    private BOMDetailPage _bomdetailPage;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private ITestOutputHelper _outputHelper;

    public OrderSteps(ITestOutputHelper outputHelper, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, BOMDetailPage bomdetailPage)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _outputHelper = outputHelper;
      _bomdetailPage = bomdetailPage;
    }

    [Then(@"outstanding quantity equals zero and ordered quantity is accurate")]
    public void ThenOutstandingQuantityEqualsZeroAndOrderedQuantityIsAccurate()
    {
      initialQuantity = initialQuantity.Replace(",", "");
      initialQuantity = initialQuantity.Replace(".00", "");
      Assert.Equal(initialQuantity, _bomdetailPage.ReturnRequiredQuantity());
      newQuantity = newQuantity.Replace(".00", "");
      Assert.Equal(newQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the digital order is submitted")]
    public void ThenTheDigitalOrderIsSubmitted()
    {
      var orderStatus = _orderDetailPage.ReturnDigitalOrderStatus();
      Assert.Equal("Submitted", orderStatus);
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the error message is displayed")]
    public void ThenTheErrorMessageIsDisplayed()
    {
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      Assert.Equal(message.InvalidQuantityMessage, _orderDetailPage.ReturnInvalidQuantityMessage());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the item is deleted from the order")]
    public void ThenTheItemIsDeletedFromTheOrder()
    {
      Assert.Equal((previousItemCount - 1), _orderDetailPage.ReturnItemCount());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is created")]
    public void ThenTheOrderIsCreated()
    {
      _orderHelper.EnterQuantity("15");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndFindOrder(expectedOrder);
      Assert.Equal(expectedOrder, _myOrdersPage.ReturnOrderNumber());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is deleted")]
    public void ThenTheOrderIsDeleted()
    {
      Messages message = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      Assert.Equal(message.NoDataMessage, _myOrdersPage.ReturnNoDataMessage());
    }

    [Then(@"the order is edited")]
    public void ThenTheOrderIsEdited()
    {
      var attributeValue = "value";
      var OrderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[1];
      _orderDetailPage.ClickDeliveryDetailsTab();
      Assert.Equal(OrderFieldsData.RequiredDate, _orderDetailPage.ReturnRequiredByDate(attributeValue));
      Assert.Equal(OrderFieldsData.BillingCountry, _orderDetailPage.ReturnBillingCountry(attributeValue));
      Assert.Equal(OrderFieldsData.BillingAddress1, _orderDetailPage.ReturnBillingAddress1(attributeValue));
      Assert.Equal(OrderFieldsData.BillingAddress2, _orderDetailPage.ReturnBillingAddress2(attributeValue));
      Assert.Equal(OrderFieldsData.BillingCity, _orderDetailPage.ReturnBillingCity(attributeValue));
      Assert.Equal(OrderFieldsData.BillingState, _orderDetailPage.ReturnBillingState(attributeValue));
      Assert.Equal(OrderFieldsData.BillingPostalCode, _orderDetailPage.ReturnBillingPostalCode(attributeValue));
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is submitted")]
    public void ThenTheOrderIsSubmitted()
    {
      var orderStatus = _orderDetailPage.ReturnOrderStatus();
      Assert.Equal("Submitted", orderStatus);
      //_orderHelper.DeleteAllOrders();
    }

    [When(@"the item quantity is negative")]
    public void WhenTheItemQuantityIsNegative()
    {
      _orderHelper.EnterQuantity("-10");
    }

    [When(@"the item quantity is zeroed out")]
    public void WhenTheItemQuantityIsZeroedOut()
    {
      _orderHelper.EnterQuantity("0");
    }

    [When(@"the user changes the quantity to a larger quantity")]
    public void WhenTheUserChangesTheQuantityToALargerQuantity()
    {
      initialQuantity = _orderDetailPage.ReturnItemQuantity();
      numericInitialQuantity = Decimal.Parse(initialQuantity);
      numericNewQuantity = numericInitialQuantity + 100;
      newQuantity = numericNewQuantity.ToString();
      _orderHelper.EnterQuantity(newQuantity);
      _orderHelper.SendOrder();
      _orderDetailPage.ClickBreadcrumbBom();
    }

    [When(@"the user creates an order")]
    public void WhenTheUserCreatesAnOrder()
    {
      _orderHelper.SetupOrder("manual");
    }

    [When(@"the user deletes all items from the order")]
    public void WhenTheUserDeletesAlltemsFromTheOrder()
    {
      _orderHelper.EnterQuantity("15");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.DeleteAllItems();
      _orderHelper.GoToOrders();
      _orderHelper.FindOrder(expectedOrder);
    }

    [When(@"the user deletes an item from the order")]
    public void WhenTheUserDeletesAnItemFromAnOrder()
    {
      _orderHelper.EnterQuantity("15");
      previousItemCount = _orderDetailPage.ReturnItemCount();
      _orderHelper.DeleteAnItem();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user deletes an order")]
    public void WhenTheUserDeletesAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SaveAndGoToOrders();
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      _orderHelper.EnterQuantity("15");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _outputHelper.WriteLine("Expected Order = " + expectedOrder);
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.EditOrder();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      _orderHelper.SetupOrder("digital");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SendOrder();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      _orderHelper.SetupOrder("manual");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SendOrder();
    }
  }
}
