using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.navigation.Pages;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using Xunit;

namespace sxui_e2e.Helper
{
  public class OrderHelper
  {
    public BOMFieldsData _bOMFieldsData;
    private static List<OrderFieldsData> _orderFieldsDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private NavigationPanelPage _navigationPanelPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsData;
    private OrderFieldsData _orderFieldsDataEdits;
    private ProjectDetailPage _projectDetailPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public OrderHelper(BOMDetailPage bOMDetailPage, BOMHelper bOMHelper, BOMListPage bOMListPage, MyQuotesOrdersPage myOrdersPage, NavigationPanelPage navigationPanelPage,
                      OrderDetailPage orderDetailPage, ProjectDetailPage projectDetailPage, ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _navigationPanelPage = navigationPanelPage;
      _bOMDetailPage = bOMDetailPage;
      _bOMHelper = bOMHelper;
      _bOMListPage = bOMListPage;
      _myQuotesOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _projectDetailPage = projectDetailPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _orderFieldsDataAll = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"));
      _orderFieldsData = _orderFieldsDataAll[0];
      _orderFieldsDataEdits = _orderFieldsDataAll[1];
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
    }

    public void AssertOrderDetails(bool edit = false)
    {
      if (edit) PerformAsserts(_orderFieldsDataEdits);
      else PerformAsserts(_orderFieldsData);
    }

    public void CreateBOM()
    {
      _projectsPage.DoubleClickFirstProject();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectDetailPage.WaitUntilBOMCountIsVisible();
      _bOMHelper.CreateBOM(_bOMFieldsData);
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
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
      _navigationPanelPage.ClickQuotesOrdersLink();
      var count = _myQuotesOrdersPage.ReturnOrderCount();

      while (count > 0)
      {
        for (int i = 0; i < count; i++)
        {
          _myQuotesOrdersPage.WaitUntilOrderNumberIsVisible();
          _myQuotesOrdersPage.ClickOrderNumber();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _orderDetailPage.ClickDeleteOrderIcon();
          DeleteConfirmation();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
        }
        count = _myQuotesOrdersPage.ReturnOrderCount();
      }
    }

    public void DeleteAnItem()
    {
      _orderDetailPage.WaitUntilItemDeleteDisabledVisible();
      _orderDetailPage.ClickItemRow();
      _orderDetailPage.WaitUntilRowSelectedVisible();
      _orderDetailPage.ClickDeleteItemIcon();
      DeleteConfirmation();
    }

    public void DeleteConfirmation()
    {
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
    }

    public void EditItemQuantity(string value)
    {
      if (value == "greater") EnterQuantity(_bOMFieldsData.ItemGreaterQuantity);
      else EnterQuantity(_bOMFieldsData.ItemLesserQuantity);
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
      _orderDetailPage.EnterDeliveryMethod(orderFieldsData.DeliveryMethod);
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
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      _orderDetailPage.WaitUntilPurchaseOrderNumberVisible();
      _waitHelper.PowerNap("large");

      if (ordertype == "manual")
      {
        _waitHelper.PowerNap("large");
        _orderDetailPage.WaitUntilEmailOrderToSupplierCheckboxReady();
        _orderDetailPage.ClickEmailOrderToSupplierCheckbox();
        _orderDetailPage.EnterContactEmail(_orderFieldsData.ContactEmail);
      }
      EnterDeliveryDetails(_orderFieldsData);
    }

    public void FindOrder(string expectedOrder)
    {
      _myQuotesOrdersPage.ClickSearchBox();
      _myQuotesOrdersPage.EnterOrderNumber(expectedOrder);
    }

    public void GoToOrders()
    {
      _navigationPanelPage.ClickQuotesOrdersLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void InitiatePricing()
    {
      CreateBOM();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilButtonDisabledInvisible();
      _bOMDetailPage.ClickGetPricesButton();
    }

    public void PerformAsserts(OrderFieldsData orderFieldsData)
    {
      var attributeValue = "value";
      _orderDetailPage.ClickDeliveryDetailsTab();
      Assert.Equal(orderFieldsData.RequiredDate, _orderDetailPage.ReturnRequiredByDate(attributeValue));
      Assert.Equal(orderFieldsData.BillingCountry, _orderDetailPage.ReturnBillingCountry(attributeValue));
      Assert.Equal(orderFieldsData.BillingAddress1, _orderDetailPage.ReturnBillingAddress1(attributeValue));
      Assert.Equal(orderFieldsData.BillingAddress2, _orderDetailPage.ReturnBillingAddress2(attributeValue));
      Assert.Equal(orderFieldsData.BillingCity, _orderDetailPage.ReturnBillingCity(attributeValue));
      Assert.Equal(orderFieldsData.BillingState, _orderDetailPage.ReturnBillingState(attributeValue));
      Assert.Equal(orderFieldsData.BillingPostalCode, _orderDetailPage.ReturnBillingPostalCode(attributeValue));
      Assert.Equal(orderFieldsData.DeliveryMethod, _orderDetailPage.ReturnDeliveryMethod(attributeValue));
      Assert.Equal(orderFieldsData.NewTotalCost, _orderDetailPage.ReturnTotalCost());
      Assert.Equal(orderFieldsData.NewTotalQuantity, _orderDetailPage.ReturnTotalQuantity());
    }

    public void SaveAndFindOrder(string expectedOrder)
    {
      SaveAndGoToOrders();
      FindOrder(expectedOrder);
      _myQuotesOrdersPage.WaitUntilSearchedOrderNumberVisible();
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
      _myQuotesOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SendOrder()
    {
      _orderDetailPage.ClickSendOrderButton();
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }
  }
}
