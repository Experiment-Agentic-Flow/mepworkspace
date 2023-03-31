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
    private WaitHelper _waitHelper;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsData;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingResultsPage _pricingResultsPage;
    private ProjectDetailPage _projectDetailPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;    

    public OrderHelper(BOMDetailPage bOMDetailPage, BOMListPage bOMListPage, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage, OrderFieldsData orderFieldsData,
    PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, ProjectDetailPage projectDetailPage,
                      ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderFieldsData = orderFieldsData;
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
      _projectDetailPage.ClickBOMCard();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(_orderFieldsData.BOMName);
      _bOMListPage.ClickAssignToProjectDropDown();
      _bOMListPage.EnterAssignToProjectText("test2");
      _bOMListPage.ClickAssignToProjectValue();
      _bOMListPage.ClickBOMFormatDropDown();
      _bOMListPage.ClickBOMFormatValue();
      _bOMListPage.ClickCostCodeDropDown();
      _bOMListPage.ClickCostCodeValue();
      _bOMListPage.EnterBOMDescription(_orderFieldsData.BOMDescription);
      _bOMListPage.ClickBOMCancelButton();
      _bOMListPage.DoubleClickFirstBOM();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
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
          _orderDetailPage.ClickDeleteIcon();
          _orderDetailPage.ClickConfirmDeleteButton();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();    
        }
        count = _myOrdersPage.ReturnOrderCount();
      }
    }

    public void EditOrder()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      InitializeOrderData(1);
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      _orderDetailPage.EnterRequiredDate(_orderFieldsData.RequiredDate);
    }

    public void FillOutOrder(string ordertype)
    {
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      InitializeOrderData(0);

      if (ordertype == "manual")
      {
        _orderDetailPage.ClickEmailOrderToSupplierCheckbox();
        _orderDetailPage.EnterContactEmail(_orderFieldsData.ContactEmail);
      }
      
      _orderDetailPage.EnterRequiredDate(_orderFieldsData.RequiredDate);
      _orderDetailPage.EnterShippingAddress("Ship Here");
      _orderDetailPage.EnterBillingAddress("Bill Here");
      _waitHelper.PowerNap();
      _orderDetailPage.ClickItemQuantity();
      _orderDetailPage.EnterItemQuantity("15");
      _orderDetailPage.ClickDeliveryDetailsTab();
      _orderDetailPage.ClickBillingCountryDropDownArrow();
      _orderDetailPage.ClickCountry("United States");
      _orderDetailPage.EnterBillingAddress1(_orderFieldsData.BillingAddress1);
      _orderDetailPage.EnterBillingAddress2(_orderFieldsData.BillingAddress2);
      _orderDetailPage.EnterBillingCity(_orderFieldsData.BillingCity);
      _orderDetailPage.ClickBillingStateDropDownArrow();
      _orderDetailPage.EnterBillingPostalCode(_orderFieldsData.BillingPostalCode);
      _orderDetailPage.CheckSameAddressAsBilling();
      _orderDetailPage.ClickOrderDetailsTab();
    }

    public void GetPrices(string ordertype)
    {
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
      _bOMDetailPage.WaitUntilCheckBoxVisible();
    }

    public void InitializeOrderData(int index)
    {
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[index];
    }

    public void SaveAndFindOrder(string expectedOrder)
    {
      SaveAndGoToOrders();
      _myOrdersPage.WaitUntilOrderNumberIsVisible();
      _myOrdersPage.ClickSearchBox();
      _myOrdersPage.EnterOrderNumber(expectedOrder);
      _myOrdersPage.WaitUntilSearchedOrderNumberVisible();
    }

    public void SaveAndGoToOrders()
    {
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.ClickMyOrdersButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SendOrder()
    {
      _orderDetailPage.ClickSendOrderButton();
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
