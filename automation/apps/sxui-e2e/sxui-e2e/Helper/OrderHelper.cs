using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.navigation.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Helper
{
  public class OrderHelper
  {
    public BOMCreation _bOMCreation;
    public OrderFieldsData _orderFieldsData;
    private static List<OrderFieldsData> _orderFieldsDataAll;
    private BOMDetailPage _bOMDetailPage;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private NavigationPanelPage _navigationPanelPage;
    private OrderDetailPage _orderDetailPage;
    private OrderFieldsData _orderFieldsDataEdits;
    private OrderFieldsData _orderFieldsDataErp;
    private OrderFieldsData _orderFieldsSubmittedDigital;
    private OrderFieldsData _orderFieldsSubmittedManual;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private Toast _toast;
    private WaitHelper _waitHelper;

    public OrderHelper(BOMDetailPage bOMDetailPage, BomHelper bOMHelper, BOMListPage bOMListPage, MyQuotesOrdersPage myQuotesOrdersPage, NavigationPanelPage navigationPanelPage,
                      OrderDetailPage orderDetailPage, ProjectDetailsPage projectDetailPage, ScenarioContext scenarioContext, Spinners spinner, WaitHelper waitHelper, Toast toast)
    {
      _navigationPanelPage = navigationPanelPage;
      _bOMDetailPage = bOMDetailPage;
      _myQuotesOrdersPage = myQuotesOrdersPage;
      _orderDetailPage = orderDetailPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _orderFieldsDataAll = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"));
      _orderFieldsData = _orderFieldsDataAll[0];
      _orderFieldsDataEdits = _orderFieldsDataAll[1];
      _orderFieldsDataErp = _orderFieldsDataAll[2];
      _orderFieldsSubmittedDigital = _orderFieldsDataAll[4];
      _orderFieldsSubmittedManual = _orderFieldsDataAll[5];
      _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _scenarioContext = scenarioContext;
      _toast = toast;
    }

    public void AssertOrderDetails()
    {
      PerformAsserts(_orderFieldsData);
    }

    public void AssertOrderDetailsSubmitted(string supplierType)
    {
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _orderDetailPage.ReturnProjectName());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _orderDetailPage.ReturnBomName());
      Assert.Equal(_orderFieldsSubmittedDigital.LastEditTime, _orderDetailPage.ReturnLastEditElapsedTime());
      if (supplierType == "Digital")
      {
        Assert.Equal(_orderFieldsSubmittedDigital.SupplierName, _orderDetailPage.ReturnSupplierName());
        Assert.Equal(_orderFieldsSubmittedDigital.OrderStatus, _orderDetailPage.ReturnDigitalOrderStatus());
      }
      else
      {
        Assert.Equal(_orderFieldsSubmittedManual.SupplierName, _orderDetailPage.ReturnSupplierName());
        Assert.Equal(_orderFieldsSubmittedManual.OrderStatus, _orderDetailPage.ReturnOrderStatus());
      }
    }

    public void AssertOrderDetailsWithTotals(bool edit = false)
    {
      if (edit) PerformAssertsWithTotals(_orderFieldsDataEdits);
      else PerformAssertsWithTotals(_orderFieldsData);
    }
    public void AssertSyncToErpOrder()
    {
      Assert.Equal("Ordered", _orderDetailPage.ReturnOrderStatus());
      Assert.Equal("ERP Sync Submitted", _orderDetailPage.ReturnErpSyncText());
      Assert.Equal(_orderFieldsDataErp.ERPSyncText, _orderDetailPage.ReturnErpSyncText());
      Assert.Equal(_orderFieldsDataErp.OrderStatus, _orderDetailPage.ReturnOrderStatus());
      _waitHelper.PowerNap("large");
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
      _navigationPanelPage.ClickMyQuotesOrdersLink();
      var count = _myQuotesOrdersPage.ReturnOrderCount();

      while (count > 0)
      {
        for (int i = 0; i < count; i++)
        {
          _myQuotesOrdersPage.WaitUntilOrderNumberIsVisible();
          _myQuotesOrdersPage.ClickOrderNumber();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _orderDetailPage.ClickDeleteOrderButton();
          DeleteConfirmation();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
          _spinner.WaitForBigBlueSpinnerToBeInvisible();
        }
        count = _myQuotesOrdersPage.ReturnOrderCount();
      }
    }

    public void DeleteAnItem()
    {
      _orderDetailPage.WaitUntilButtonDeleteItemVisible();
      _orderDetailPage.ClickItemRow();
      _orderDetailPage.WaitUntilRowSelectedVisible();
      _orderDetailPage.ClickDeleteItemButton();
      DeleteConfirmation();
      _waitHelper.PowerNap();
    }

    public void DeleteConfirmation()
    {
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
      _toast.WaitForToastSuccessToBeVisible();
    }

    public void DeleteOrder()
    {
      _orderDetailPage.ClickDeleteOrderButton();
      DeleteConfirmation();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void EditItemQuantity(string value)
    {
      if (value == "greater") EnterQuantity(_bOMCreation.ItemGreaterQuantity, 1);
      else EnterQuantity(_bOMCreation.ItemLesserQuantity, 1);
      SendOrderWithConfirmation();
      _orderDetailPage.ClickBreadcrumbBom();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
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

    public void EnterEmailContact(string email)
    {
      _waitHelper.PowerNap("large");
      _orderDetailPage.WaitUntilEmailOrderToSupplierCheckboxReady();
      _orderDetailPage.ClickEmailOrderToSupplierCheckbox();
      _orderDetailPage.EnterContactEmail(email);
    }

    public void EnterQuantity(string quantity, int index = 0)
    {
      _orderDetailPage.ClickItemQuantity(index);
      _waitHelper.PowerNap("large");
      _orderDetailPage.EnterItemQuantity(quantity);
      _waitHelper.PowerNap("large");
      if (quantity != "0" && quantity != "-10")
      {
        _orderDetailPage.WaitUntilItemQuantityVisible();
      }
    }

    public void FindOrder(string expectedOrder)
    {
      _myQuotesOrdersPage.ClickSearchBox();
      _myQuotesOrdersPage.EnterOrderNumber(expectedOrder);
    }

    public void GoToMyQuotesOrdersPage()
    {
      _navigationPanelPage.ClickMyQuotesOrdersLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBackgroundSpinnerToBeVisible();
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
    }

    public void OrderSyncToErp()
    {
      _orderDetailPage.ClickOrderStatusDropdown();
      _orderDetailPage.ClickOrderStatus(2);
      _orderDetailPage.ClickOrderSyncToErpButton();
      _orderDetailPage.ClickConfirmationButton();
      _orderDetailPage.WaitUntilErpSyncSubmittedVisible();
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
    }

    public void PerformAssertsWithTotals(OrderFieldsData orderFieldsData)
    {
      PerformAsserts(orderFieldsData);
      Assert.Equal(orderFieldsData.NewTotalCost, _orderDetailPage.ReturnTotalCost());
      Assert.Equal(orderFieldsData.NewTotalQuantity, _orderDetailPage.ReturnTotalQuantity());
    }

    public void SaveAndFindOrder(string expectedOrder)
    {
      SaveAndGoToMyQuotesOrdersPage();
      FindOrder(expectedOrder);
      _myQuotesOrdersPage.WaitUntilSearchedOrderNumberVisible();
    }

    public void SaveAndGoToMyQuotesOrdersPage()
    {
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
      GoToMyQuotesOrdersPage();
    }

    public void SaveAndReopenOrder(string expectedOrder)
    {
      SaveAndFindOrder(expectedOrder);
      _myQuotesOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void SaveOrder()
    {
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
    }

    public void SendOrderNoConfirmation()
    {
      _orderDetailPage.ClickSendOrderButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _toast.WaitForToastSuccessToBeVisible();
      _orderDetailPage.WaitUntilSendOrderToastSuccessVisible();
      _orderDetailPage.WaitUntilSendOrderToastSuccessInVisible();
    }

    public void SendOrderWithConfirmation()
    {
      _orderDetailPage.ClickSendOrderButton();
      _orderDetailPage.WaitUntilConfirmationPopUpVisible();
      _orderDetailPage.ClickConfirmationButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _toast.WaitForToastSuccessToBeVisible();
      _orderDetailPage.WaitUntilSendOrderToastSuccessVisible();
      _orderDetailPage.WaitUntilSendOrderToastSuccessInVisible();
    }

    public void StartOrderAndFillOutOrder(string ordertype = "manual")
    {
      _bOMDetailPage.WaitUntilStatusBackgroundInvisible();
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox(0);
      _bOMDetailPage.ClickOrderButton();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderDetailPage.WaitUntilTotalOrderCostVisible();
      _orderDetailPage.WaitUntilPurchaseOrderNumberVisible();
      _orderDetailPage.WaitUntilItemDescriptionIsVisible();
      _waitHelper.PowerNap("large");

      if (ordertype == "manual")
      {
        EnterEmailContact(_orderFieldsData.ContactEmail);
      }
      else if (ordertype == "erpsync")
      {
        EnterEmailContact(_orderFieldsDataErp.ContactEmail);
        _orderDetailPage.EnterGlCode(_orderFieldsDataErp.GLCode);
      }
      EnterDeliveryDetails(_orderFieldsData);
    }
  }
}
