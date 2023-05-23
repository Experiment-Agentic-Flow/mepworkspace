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
    public int previousItemCount;
    private BOMDetailPage _bomdetailPage;
    private BOMFieldsData _bOMFieldsData;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private ITestOutputHelper _outputHelper;
    private string expectedOrder;

    public OrderSteps(ITestOutputHelper outputHelper, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, BOMDetailPage bomdetailPage)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _outputHelper = outputHelper;
      _bomdetailPage = bomdetailPage;
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
    }

    [Then(@"BOM greater quantities are accurate")]
    public void ThenBOMGreaterQuantitiesAreAccurate()
    {
      Assert.Equal(_bOMFieldsData.BOMItemRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMFieldsData.BOMItemGreaterQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity());
      Assert.Equal(_bOMFieldsData.BOMItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"BOM lesser quantities are accurate")]
    public void ThenBOMLesserQuantitiesAreAccurate()
    {
      Assert.Equal(_bOMFieldsData.BOMItemRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMFieldsData.BOMItemLesserQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal(_bOMFieldsData.BOMItemLesserExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity());
      Assert.Equal(_bOMFieldsData.BOMItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the digital order is submitted")]
    public void ThenTheDigitalOrderIsSubmitted()
    {
      Assert.Equal("Submitted", _orderDetailPage.ReturnDigitalOrderStatus());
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
      Assert.Equal("Submitted", _orderDetailPage.ReturnOrderStatus());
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
      _orderHelper.EditItemQuantity("greater");
    }

    [When(@"the user changes the quantity to a lesser quantity")]
    public void WhenTheUserChangesTheQuantityToALesserQuantity()
    {
      _orderHelper.EditItemQuantity("lesser");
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
