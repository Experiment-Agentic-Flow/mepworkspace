using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public sealed class OrderSteps
  {    
    private WaitHelper _waitHelper;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private MyOrdersPage _myOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingResultsPage _pricingResultsPage;
    private ProjectDetailPage _projectDetailPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;

    public string expectedOrder;

    public OrderSteps(BOMDetailPage bOMDetailPage, BOMListPage bOMListPage, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage,
                      PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, ProjectDetailPage projectDetailPage,
                      ProjectsPage projectsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _projectDetailPage = projectDetailPage;     
      _projectsPage = projectsPage;
      _spinner = spinner;     
      _waitHelper = waitHelper;
    }


    [When(@"the user creates an order")]
    public void WhenTheUserCreatesAnOrder()
    {
      _projectsPage.DoubleClickFirstProject();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectDetailPage.ClickBOMCard();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      OrderFieldsData orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[0];      
      _bOMListPage.EnterBOMName(orderFieldsData.BOMName);
      _bOMListPage.ClickAssignToProjectDropDown();
      _bOMListPage.EnterAssignToProjectText("test2");
      _bOMListPage.ClickAssignToProjectValue();
      _bOMListPage.ClickBOMFormatDropDown();
      _bOMListPage.ClickBOMFormatValue();
      _bOMListPage.ClickCostCodeDropDown();
      _bOMListPage.ClickCostCodeValue();
      _bOMListPage.EnterBOMDescription(orderFieldsData.BOMDescription);
      _bOMListPage.ClickBOMCancelButton();
      _bOMListPage.DoubleClickFirstBOM();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible(); 
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickGetPricesButton();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();

      for (int i = 0; i < supplierCount; i++)
      {
        var supplierName = _pickSuppliersPage.ReturnSupplierName(i);

        if (supplierName == orderFieldsData.SupplierName)
        {
          var checkboxIndex = i + 1;
          _pickSuppliersPage.ClickSupplierCheckbox(checkboxIndex);
          break;
        }        
      }

      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _pricingResultsPage.ClickApplySelectionsButton();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();   
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderDetailPage.EnterRequiredDate(orderFieldsData.RequiredDate);
      _orderDetailPage.ClickDeliveryDetailsTab();
      _orderDetailPage.ClickBillingCountryDropDownArrow();      
      _orderDetailPage.EnterBillingAddress1(orderFieldsData.BillingAddress1);
      _orderDetailPage.EnterBillingAddress2(orderFieldsData.BillingAddress2);
      _orderDetailPage.EnterBillingCity(orderFieldsData.BillingCity);
      _orderDetailPage.ClickBillingStateDropDownArrow();
      _orderDetailPage.EnterBillingPostalCode(orderFieldsData.BillingPostalCode);
      _orderDetailPage.CheckSameAddressAsBilling();
      _orderDetailPage.ClickSaveButton();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _orderDetailPage.ClickMyOrdersButton();
      _myOrdersPage.ClickSearchBox();
      _myOrdersPage.EnterOrderNumber(expectedOrder);
    }

    [Then(@"the order is created")]
    public void ThenTheOrderIsCreated()
    {
      Assert.Equal(expectedOrder, _myOrdersPage.ReturnOrderNumber());     
    }
  }
}
