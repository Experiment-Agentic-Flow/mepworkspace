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
    public BOMFieldsData _bOMFieldsData;
    private static List<OrderFieldsData> _orderFieldsDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsData;
    private OrderFieldsData _orderFieldsDataEdits;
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
      _orderFieldsDataAll = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"));
      _orderFieldsData = _orderFieldsDataAll[0];
      _orderFieldsDataEdits = _orderFieldsDataAll[1];
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
    }

    public void ApplyPriceSelections()
    {
      _pricingResultsPage.ClickApplySelectionsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _bOMDetailPage.WaitUntilCheckBoxVisible();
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
          DeleteConfirmation();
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
      DeleteConfirmation();
    }

    public void DeleteConfirmation()
    {
      _orderDetailPage.ClickDeleteItemIcon();
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
    }

    public void EditItemQuantity(string value)
    {
      if (value == "greater") EnterQuantity(_bOMFieldsData.BOMItemGreaterQuantity);
      else EnterQuantity(_bOMFieldsData.BOMItemLesserQuantity);
      SendOrder();
      _orderDetailPage.ClickBreadcrumbBom();
    }

    public void EditOrder()
    {
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      EnterDeliveryDetails(_orderFieldsDataEdits);
      EnterQuantity("100");
    }

    public void EnterDeliveryDetails(OrderFieldsData orderFieldsData)
    {
      _orderDetailPage.ClickDeliveryDetailsTab();
      _orderDetailPage.EnterRequiredDate(orderFieldsData.RequiredDate);
      _orderDetailPage.EnterBillingCountry(orderFieldsData.BillingCountry);
      _orderDetailPage.EnterBillingAddress1(orderFieldsData.BillingAddress1);
      _orderDetailPage.EnterBillingAddress2(orderFieldsData.BillingAddress2);
      _orderDetailPage.EnterBillingCity(orderFieldsData.BillingCity);
      _orderDetailPage.EnterBillingState(orderFieldsData.BillingState);
      _orderDetailPage.EnterBillingPostalCode(orderFieldsData.BillingPostalCode);
      _orderDetailPage.CheckSameAddressAsBilling();
      _orderDetailPage.ClickOrderDetailsTab();
    }

    public void EnterQuantity(string quantity)
    {
      _orderDetailPage.ClickItemQuantity(0);
      _orderDetailPage.EnterItemQuantity(quantity);
      _waitHelper.PowerNap("large");
      if (quantity != "0" && quantity != "-10")
      {
        _orderDetailPage.WaitUntilItemQuantityVisible();
      }
    }

    public void FillOutOrder(string ordertype)
    {
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      _orderDetailPage.WaitUntilPurchaseOrderNumberVisible();

      if (ordertype == "manual")
      {
        _waitHelper.PowerNap("large");
        _orderDetailPage.ClickEmailOrderToSupplierCheckbox();
        _orderDetailPage.EnterContactEmail(_orderFieldsData.ContactEmail);
      }
      EnterDeliveryDetails(_orderFieldsData);
    }

    public void FindOrder(string expectedOrder)
    {
      _myOrdersPage.ClickSearchBox();
      _myOrdersPage.EnterOrderNumber(expectedOrder);
    }

    public void GetPrices(string ordertype)
    {
      PickSuppliers(ordertype);
      SelectLowestPrice();
      ApplyPriceSelections();
    }

    public void GoToOrders()
    {
      _orderDetailPage.ClickMyOrdersButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void PickSuppliers(string ordertype)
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
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      GoToOrders();
    }

    public void SaveAndReopenOrder(string expectedOrder)
    {
      SaveAndFindOrder(expectedOrder);
      _myOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SelectLowestPrice()
    {
      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();
      _pricingResultsPage.WaitUntilItemDescriptionVisible();
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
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
