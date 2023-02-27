using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using sxui_e2e.Pages;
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
      _waitHelper.PowerNap("large");
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.ClickBOMName();
      _bOMListPage.EnterBOMName("Basement Wiring");
      _bOMListPage.ClickAssignToProjectDropDown();
      _bOMListPage.ClickAssignToProjectText("test2");
      _bOMListPage.ClickBOMCancelButton();
      _bOMListPage.DoubleClickFirstBOM();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickGetPricesButton();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();

      for (int i = 0; i < supplierCount; i++)
      {
        var supplierName = _pickSuppliersPage.ReturnSupplierName(i);

        if (supplierName == "Trimble Dev Testing - Distributor 3")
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
      _waitHelper.PowerNap("large");
      _pricingResultsPage.ClickApplySelectionsButton();
      _waitHelper.PowerNap("large");
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();      
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderDetailPage.ClickSaveButton();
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
