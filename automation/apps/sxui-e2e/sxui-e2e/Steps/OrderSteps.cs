using MEP.automation.core;
using MEP.automation.core.Helpers;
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
    private WebDriverManager _webDriverManager;
    
    public string expectedOrder;

    public OrderSteps(BOMDetailPage bOMDetailPage, BOMListPage bOMListPage, MyOrdersPage myOrdersPage, OrderDetailPage orderDetailPage,
                      PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, ProjectDetailPage projectDetailPage,
                      ProjectsPage projectsPage, WaitHelper waitHelper, WebDriverManager webDriverManager)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _myOrdersPage = myOrdersPage;
      _orderDetailPage = orderDetailPage;
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _projectDetailPage = projectDetailPage;     
      _projectsPage = projectsPage;
      _webDriverManager = webDriverManager;      
      _waitHelper = waitHelper;
    }


    [When(@"the user creates an order")]
    public void WhenTheUserCreatesAnOrder()
    {
      _projectsPage.DoubleClickFirstProject();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();      
      _projectDetailPage.ClickBOMCard();      
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();     
      _waitHelper.PowerNap("large");
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.ClickBOMName();
      _bOMListPage.EnterBOMName("Basement Wiring");
      _bOMListPage.ClickAssignToProjectDropDown();
      _bOMListPage.ClickAssignToProjectText("test2");
      _bOMListPage.ClickBOMCancelButton();
      _bOMListPage.DoubleClickFirstBOM();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickGetPricesButton();
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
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
      _projectsPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _waitHelper.PowerNap("large");
      _pricingResultsPage.ClickApplySelectionsButton();
      _waitHelper.PowerNap("large");
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.ClickOrderButton();      
      _bOMDetailPage.WaitForBigBlueSpinnerSpinnerToBeInvisible();     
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
