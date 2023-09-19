using System.Collections.Generic;
using System.IO;
using MEP.automation.pricing.Helper;
using MEP.automation.pricing.Pages;
using MEP.automation.pricing.TestData;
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
    private static List<PricingResultsFields> _pricingResultsFieldsDataAll;
    private BOMDetailPage _bomdetailPage;
    private BOMFieldsData _bOMFieldsData;
    private PricingResultsFields _initalPricingResultsFields;
    private Messages _messages;
    private MyQuotesOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingAssertHelper _pricingAssertHelper;
    private PricingFields _pricingFields;
    private PricingHelper _pricingHelper;
    private PricingPickSuppliersFields _pricingPickSuppliersFields;
    private PricingResultsFields _pricingResultsAfterLowestPriceSelectionFields;
    private string expectedOrder;

    public OrderSteps(MyQuotesOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, PricingHelper pricingHelper,
                      BOMDetailPage bomdetailPage, PickSuppliersPage pickSuppliersPage, PricingAssertHelper pricingAssertHelper)
    {
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _pricingHelper = pricingHelper;
      _bomdetailPage = bomdetailPage;
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _pricingFields = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData.json"))[0];
      _pricingPickSuppliersFields = JsonConvert.DeserializeObject<List<PricingPickSuppliersFields>>(File.ReadAllText(@"TestData/PricingPickSuppliersData.json"))[0];
      _pricingResultsFieldsDataAll = JsonConvert.DeserializeObject<List<PricingResultsFields>>(File.ReadAllText(@"TestData/PricingResultsData.json"));
      _initalPricingResultsFields = _pricingResultsFieldsDataAll[0];
      _pricingResultsAfterLowestPriceSelectionFields = _pricingResultsFieldsDataAll[1];
      _pickSuppliersPage = pickSuppliersPage;
      _pricingAssertHelper = pricingAssertHelper;
    }

    public void CreateOrder(string type = "manual")
    {
      _orderHelper.InitiatePricing();
      _pricingHelper.GetPrices(type);
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder(type);
    }

    [Then(@"BOM greater quantities are accurate")]
    public void ThenBOMGreaterQuantitiesAreAccurate()
    {
      Assert.Equal(_bOMFieldsData.ItemRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMFieldsData.ItemGreaterQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity());
      Assert.Equal(_bOMFieldsData.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"BOM lesser quantities are accurate")]
    public void ThenBOMLesserQuantitiesAreAccurate()
    {
      Assert.Equal(_bOMFieldsData.ItemRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMFieldsData.ItemLesserQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal(_bOMFieldsData.ItemLesserExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity());
      Assert.Equal(_bOMFieldsData.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the BOM Detail page is valid")]
    public void ThenTheBOMDetailPageIsValid()
    {
      Assert.Equal(_pricingFields.ManualSupplierName, _bomdetailPage.ReturnSupplierName());
      Assert.Equal(_initalPricingResultsFields.PricingResultsAcceptedPriceWithDollarSign, _bomdetailPage.ReturnSupplierPrice());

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

    [Then(@"the Initial Pricing Results page is valid")]
    public void ThenTheInitialPricingResultsPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_initalPricingResultsFields);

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
      _orderHelper.AssertOrderDetails();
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
      _orderHelper.AssertOrderDetails(true);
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
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersHeader, _pickSuppliersPage.ReturnPageHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnName, _pickSuppliersPage.ReturnSupplierNameColumnHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnAddress, _pickSuppliersPage.ReturnSupplierAddressColumnHeader());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the Pricing Results page is valid")]
    public void ThenThePricingResultsPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_pricingResultsAfterLowestPriceSelectionFields);

      //_orderHelper.DeleteAllOrders();
    }

    [When(@"Alternates is not selected")]
    public void WhenAlternatesIsNotSelected()
    {
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pricingHelper.ApplyPickedSuppliers();
    }

    [When(@"Alternates is selected")]
    public void WhenAlternatesIsSelected()
    {
      _pricingHelper.ApplyPickedSuppliers();
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _orderHelper.InitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"lowest price is selected")]
    public void WhenLowestPriceIsSelected()
    {
      _orderHelper.InitiatePricing();
      _pricingHelper.PickSuppliers();
      _pricingHelper.SelectLowestPrice();
    }

    [When(@"price selections are applied")]
    public void WhenPriceSelectionsAreApplied()
    {
      _orderHelper.InitiatePricing();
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
      CreateOrder();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user deletes all items from the order")]
    public void WhenTheUserDeletesAlltemsFromTheOrder()
    {
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.DeleteAllItems();
      _orderHelper.GoToOrders();
      _orderHelper.FindOrder(expectedOrder);
    }

    [When(@"the user deletes an item from the order")]
    public void WhenTheUserDeletesAnItemFromAnOrder()
    {
      previousItemCount = _orderDetailPage.ReturnItemCount();
      _orderHelper.DeleteAnItem();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user deletes an order")]
    public void WhenTheUserDeletesAnOrder()
    {
      CreateOrder();
      _orderHelper.SaveAndGoToOrders();
      _orderHelper.DeleteAllOrders();
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      CreateOrder();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.EditOrder();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      CreateOrder("digital");
      _orderHelper.EnterQuantity("15");
      _orderDetailPage.EnterInternalNote("Quantity changed to 15");
      _orderHelper.SendOrder();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      CreateOrder();
      _orderHelper.EnterQuantity("15");
      _orderDetailPage.EnterInternalNote("Quantity changed to 15");
      _orderHelper.SendOrder();
    }
  }
}
