using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.pricing.Helper;
using MEP.automation.pricing.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class OrderSteps
  {
    public int previousItemCount;
    private BOMDetailPage _bomdetailPage;
    private BOMFieldsData _bOMFieldsData;
    private Messages _messages;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsData;
    private OrderHelper _orderHelper;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingData _pricingData;
    private PricingHelper _pricingHelper;
    private PricingResultsPage _pricingResultsPage;
    private WaitHelper _waitHelper;
    private string expectedOrder;

    public OrderSteps(MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, PricingHelper pricingHelper,
                      BOMDetailPage bomdetailPage, PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, WaitHelper waitHelper)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _pricingHelper = pricingHelper;
      _bomdetailPage = bomdetailPage;
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[1];
      _pricingData = JsonConvert.DeserializeObject<List<PricingData>>(File.ReadAllText(@"TestData/PricingData.json"))[0];
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _waitHelper = waitHelper;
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

    [Then(@"the BOM Detail page is valid")]
    public void ThenTheBOMDetailPageIsValid()
    {
      Assert.Equal(_orderFieldsData.ManualSupplierName, _bomdetailPage.ReturnSupplierName());
      Assert.Equal(_pricingData.PricingResultsAcceptedPriceWithDollarSign, _bomdetailPage.ReturnSupplierPrice());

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
      Assert.Equal(_messages.InvalidQuantityMessage, _orderDetailPage.ReturnInvalidQuantityMessage());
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
      Assert.Equal(_messages.NoDataMessage, _myOrdersPage.ReturnNoDataMessage());
    }

    [Then(@"the order is edited")]
    public void ThenTheOrderIsEdited()
    {
      var attributeValue = "value";
      _orderDetailPage.ClickDeliveryDetailsTab();
      Assert.Equal(_orderFieldsData.RequiredDate, _orderDetailPage.ReturnRequiredByDate(attributeValue));
      Assert.Equal(_orderFieldsData.BillingCountry, _orderDetailPage.ReturnBillingCountry(attributeValue));
      Assert.Equal(_orderFieldsData.BillingAddress1, _orderDetailPage.ReturnBillingAddress1(attributeValue));
      Assert.Equal(_orderFieldsData.BillingAddress2, _orderDetailPage.ReturnBillingAddress2(attributeValue));
      Assert.Equal(_orderFieldsData.BillingCity, _orderDetailPage.ReturnBillingCity(attributeValue));
      Assert.Equal(_orderFieldsData.BillingState, _orderDetailPage.ReturnBillingState(attributeValue));
      Assert.Equal(_orderFieldsData.BillingPostalCode, _orderDetailPage.ReturnBillingPostalCode(attributeValue));
      Assert.Equal(_orderFieldsData.NewTotalCost, _orderDetailPage.ReturnTotalCost());
      Assert.Equal(_orderFieldsData.NewTotalQuantity, _orderDetailPage.ReturnTotalQuantity());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is submitted")]
    public void ThenTheOrderIsSubmitted()
    {
      Assert.Equal("Submitted", _orderDetailPage.ReturnOrderStatus());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the Pick Suppliers page loads")]
    public void ThenThePickSuppliersPageLoads()
    {
      Assert.Equal(_pricingData.PickSuppliersHeader, _pickSuppliersPage.ReturnPageHeader());
      Assert.Equal(_pricingData.PickSuppliersColumnName, _pickSuppliersPage.ReturnSupplierNameColumnHeader());
      Assert.Equal(_pricingData.PickSuppliersColumnAddress, _pickSuppliersPage.ReturnSupplierAddressColumnHeader());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the Pricing Results page is valid")]
    public void ThenThePricingResultsPageIsValid()
    {
      Assert.Equal(_pricingData.PricingResultsHeader, _pricingResultsPage.ReturnPageHeader());
      Assert.Equal(_pricingData.PricingResultsAcceptedPrice, _pricingResultsPage.ReturnAcceptedPrice());
      Assert.Equal(_pricingData.PricingResultsDistributorPrice, _pricingResultsPage.ReturnLowestPrice());
      Assert.Equal(_pricingData.PricingResultsQuantity, _pricingResultsPage.ReturnQuantity());
      Assert.Equal(_pricingData.PricingResultsSelectedCount, _pricingResultsPage.ReturnSelectedCount());
      Assert.Equal(_pricingData.PricingResultsDescriptionColumnHeader, _pricingResultsPage.ReturnDescriptionColumnHeader());
      Assert.Equal(_pricingData.PricingResultsSizeColumnHeader, _pricingResultsPage.ReturnSizeColumnHeader());
      Assert.Equal(_pricingData.PricingResultsPriceUnitColumnHeader, _pricingResultsPage.ReturnPriceUnitColumnHeader());
      Assert.Equal(_pricingData.PricingResultsQuantityColumnHeader, _pricingResultsPage.ReturnQuantityColumnHeader());
      Assert.Equal(_pricingData.PricingResultsAcceptedPriceColumnHeader, _pricingResultsPage.ReturnAcceptedPriceColumnHeader());
      Assert.Equal(_pricingData.PricingResultsBudgetColumnHeader, _pricingResultsPage.ReturnBudgetColumnHeader());
      Assert.Equal(_pricingData.PricingResultsTotalBudget, _pricingResultsPage.ReturnTotalBudget());
      Assert.Equal(_pricingData.PricingResultsTotalAcceptedPrice, _pricingResultsPage.ReturnTotalAcceptedPrice());

      //_orderHelper.DeleteAllOrders();
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      InitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"lowest price is selected")]
    public void WhenLowestPriceIsSelected()
    {
      InitiatePricing();
      _pricingHelper.PickSuppliers();
      _pricingHelper.SelectLowestPrice();
    }

    [When(@"price selections are applied")]
    public void WhenPriceSelectionsAreApplied()
    {
      InitiatePricing();
      _pricingHelper.PickSuppliers();
      _pricingHelper.SelectLowestPrice();
      _pricingHelper.ApplyPriceSelections();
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
      InitiatePricing();
      _pricingHelper.GetPrices();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder("manual");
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
      _orderDetailPage.ClickSaveButton();
      previousItemCount = _orderDetailPage.ReturnItemCount();
      _orderHelper.DeleteAnItem();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user deletes an order")]
    public void WhenTheUserDeletesAnOrder()
    {
      InitiatePricing();
      _pricingHelper.GetPrices();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder("manual");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SaveAndGoToOrders();
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      InitiatePricing();
      _pricingHelper.GetPrices();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder("manual");
      _orderHelper.EnterQuantity("15");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.EditOrder();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      InitiatePricing();
      _pricingHelper.GetPrices("digital");
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder("digital");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SendOrder();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      InitiatePricing();
      _pricingHelper.GetPrices();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder("manual");
      _orderHelper.EnterQuantity("15");
      _orderHelper.SendOrder();
    }

    private void InitiatePricing()
    {
      _orderHelper.CreateBOM();
      _bomdetailPage.ClickCheckbox();
      _bomdetailPage.WaitUntilButtonDisabledInvisible();
      _bomdetailPage.ClickGetPricesButton();
    }
  }
}
