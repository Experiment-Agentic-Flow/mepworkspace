using System;
using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;

namespace sxui_e2e.Helper
{
  public class OrderHelper
  {
    public int ammountApplied;
    public string initialBOMNumberOfOrders;
    public string initialBOMOrderedQuantity;
    public string initialBOMOutstandingQuantity;
    public string initialBOMRequiredQuantity;
    public string initialQuantity;
    public string newQuantity;
    public decimal numericNewQuantity;

    private BOMDetailPage _bOMDetailPage;
    private BOMHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsData;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingResultsPage _pricingResultsPage;
    private ProjectDetailPage _projectDetailPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public OrderHelper(BOMDetailPage bOMDetailPage, BOMHelper bOMHelper, BOMListPage bOMListPage, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage,
                      PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, ProjectDetailPage projectDetailPage,
                      ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMHelper = bOMHelper;
      _bOMListPage = bOMListPage;
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _projectDetailPage = projectDetailPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      InitializeOrderData(0);
    }

    public void CreateBOM()
    {
      _projectsPage.DoubleClickFirstProject();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectDetailPage.WaitUntilBOMCountIsVisible();
      _bOMHelper.CreateBOM(_orderFieldsData);
      _bOMListPage.ClickBOMCancelButton();
      _bOMListPage.DoubleClickFirstBOM();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void DeleteAllItems()
    {
      var count = _orderDetailPage.ReturnItemCount();

      for (int i = 0; i < count; i++)
      {
        DeleteAnItem();
      }
      _bOMDetailPage.WaitUntilColumnGroupingVisible();
    }

    public void DeleteAllOrders()
    {
      _orderDetailPage.ClickMyOrdersButton();
      var count = _myOrdersPage.ReturnOrderCount();

      while (count > 0)
      {
        for (int i = 0; i < count; i++)
        {
          _myOrdersPage.WaitUntilOrderNumberIsVisible();
          _myOrdersPage.ClickOrderNumber();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _orderDetailPage.ClickDeleteOrderIcon();
          _orderDetailPage.WaitUntilConfirmationPopUpVisible();
          _orderDetailPage.ClickConfirmationButton();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
        }
        count = _myOrdersPage.ReturnOrderCount();
      }
    }

    public void DeleteAnItem()
    {
      _waitHelper.PowerNap("large");
      _orderDetailPage.ClickItemRow();
      // powernap usually not needed here but if system is running slow, the extra milliseconds are needed
      _waitHelper.PowerNap("medium");
      _orderDetailPage.ClickDeleteItemIcon();
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
    }

    public void EditItemQuantity(int amount)
    {
      initialQuantity = _orderDetailPage.ReturnItemQuantity();
      ammountApplied = amount;
      numericNewQuantity = Decimal.Parse(initialQuantity);
      numericNewQuantity = numericNewQuantity + amount;
      newQuantity = numericNewQuantity.ToString();
      EnterQuantity(newQuantity);
      _orderDetailPage.WaitUntilItemQuantityVisible();
      SendOrder();
      _orderDetailPage.ClickBreadcrumbBom();
    }

    public void EditOrder()
    {
      InitializeOrderData(1);
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      EnterDeliveryDetails();
    }

    public void EnterDeliveryDetails()
    {
      _orderDetailPage.ClickDeliveryDetailsTab();
      _orderDetailPage.EnterRequiredDate(_orderFieldsData.RequiredDate);
      _orderDetailPage.ClickBillingCountryDropDownArrow();
      _orderDetailPage.ClickBillingCountry(_orderFieldsData.BillingCountry);
      _orderDetailPage.ClearBillingAddress1();
      _orderDetailPage.EnterBillingAddress1(_orderFieldsData.BillingAddress1);
      _orderDetailPage.ClearBillingAddress2();
      _orderDetailPage.EnterBillingAddress2(_orderFieldsData.BillingAddress2);
      _orderDetailPage.ClearBillingCity();
      _orderDetailPage.EnterBillingCity(_orderFieldsData.BillingCity);
      _orderDetailPage.ClickBillingStateDropDownArrow();
      _orderDetailPage.ClickBillingState(_orderFieldsData.BillingState);
      _orderDetailPage.ClearBillingPostalCode();
      _orderDetailPage.EnterBillingPostalCode(_orderFieldsData.BillingPostalCode);
      _orderDetailPage.CheckSameAddressAsBilling();
      _orderDetailPage.ClickOrderDetailsTab();
    }

    public void EnterQuantity(string quantity)
    {
      _orderDetailPage.ClickItemQuantity(0);
      _orderDetailPage.EnterItemQuantity(quantity);
    }

    public void FillOutOrder(string ordertype)
    {
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      initialBOMRequiredQuantity = _bOMDetailPage.ReturnRequiredQuantity();
      initialBOMOrderedQuantity = _bOMDetailPage.ReturnOrderedQuantity();
      initialBOMOutstandingQuantity = _bOMDetailPage.ReturnOutstandingQuantity();
      initialBOMNumberOfOrders = _bOMDetailPage.ReturnNumberOfOrders();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      InitializeOrderData(0);

      if (ordertype == "manual")
      {
        _waitHelper.PowerNap("medium");
        _orderDetailPage.ClickEmailOrderToSupplierCheckbox();
        _orderDetailPage.EnterContactEmail(_orderFieldsData.ContactEmail);
      }

      EnterDeliveryDetails();
    }

    public void FindOrder(string expectedOrder)
    {
      _myOrdersPage.ClickSearchBox();
      _myOrdersPage.EnterOrderNumber(expectedOrder);
    }

    public void GetPrices(string ordertype)
    {
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickGetPricesButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();
      string supplierChoice;

      if (ordertype == "manual") supplierChoice = _orderFieldsData.ManualSupplierName;
      else supplierChoice = _orderFieldsData.DigitalSupplierName;

      for (int i = 0; i < supplierCount; i++)
      {
        var supplierName = _pickSuppliersPage.ReturnSupplierName(i);

        if (supplierName == supplierChoice)
        {
          var checkboxIndex = i + 1;
          _pickSuppliersPage.ClickSupplierCheckbox(checkboxIndex);
          break;
        }
      }

      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();
      _pricingResultsPage.WaitUntilItemDescriptionVisible();
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResultsPage.ClickApplySelectionsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _bOMDetailPage.WaitUntilCheckBoxVisible();
    }

    public void GoToOrders()
    {
      _orderDetailPage.ClickMyOrdersButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void InitializeOrderData(int index)
    {
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[index];
    }

    public void SaveAndFindOrder(string expectedOrder)
    {
      SaveAndGoToOrders();
      FindOrder(expectedOrder);
      _myOrdersPage.WaitUntilSearchedOrderNumberVisible();
    }

    public void SaveAndGoToOrders()
    {
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      GoToOrders();
    }

    public void SaveAndReopenOrder(string expectedOrder)
    {
      SaveAndFindOrder(expectedOrder);
      _myOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SendOrder()
    {
      _orderDetailPage.ClickSendOrderButton();
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SetupOrder(string ordertype)
    {
      CreateBOM();
      GetPrices(ordertype);
      FillOutOrder(ordertype);
    }
  }
}
