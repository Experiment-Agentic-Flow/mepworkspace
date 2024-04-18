using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.ProjectData;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class OrderSteps : BaseSteps
  {
    public int previousItemCount;

    private static List<ProjectFields> _projectFieldsDataAll;
    private BOMCreation _bomCreation;
    private BOMCreation _bomCreationErp;
    private BOMCreation _bomCreationSysque;
    private BOMDetailPage _bomdetailPage;
    private BomHelper _bomHelper;
    private BOMListPage _bomListPage;
    private BOMResults _bOMResults;
    private Messages _messages;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private PricingHelper _pricingHelper;
    private ProjectDetailsData _projectDetailsData;
    private ProjectDetailsPage _projectDetailsPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private QuoteHelper _quoteHelper;
    private ScenarioContext _scenarioContext;
    private SetUpTearDownHelper _setUpTearDownHelper;
    private Spinners _spinners;
    private Toast _toast;
    private WaitHelper _waitHelper;
    private string expectedOrder;
    private string expectedQuote;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public OrderSteps(BOMDetailPage bomdetailPage, BomHelper bOMHelper, BOMListPage bomListPage, MyQuotesOrdersPage myQuotesOrdersPage,
                      OrderDetailPage orderDetailPage, OrderHelper orderHelper, PricingHelper pricingHelper, ProjectDetailsPage projectDetailsPage,
                      ProjectHelper projectHelper, QuoteHelper quoteHelper, ScenarioContext scenarioContext, Spinners spinners,
                      SetUpTearDownHelper setUpTearDownHelper, Toast toast, WaitHelper waitHelper, WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _bomHelper = bOMHelper;
      _bomdetailPage = bomdetailPage;
      _bomCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _bomCreationErp = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[9];
      _bomCreationSysque = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[5];
      _bomListPage = bomListPage;
      _bOMResults = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"))[0];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _myQuotesOrdersPage = myQuotesOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _pricingHelper = pricingHelper;
      _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"))[0];
      _projectDetailsPage = projectDetailsPage;
      _projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
      _projectFields = _projectFieldsDataAll[0];
      _projectHelper = projectHelper;
      _quoteHelper = quoteHelper;
      _scenarioContext = scenarioContext;
      _setUpTearDownHelper = setUpTearDownHelper;
      _spinners = spinners;
      _toast = toast;
      _waitHelper = waitHelper;
    }

    public void CreateProjectBomOrder(string projectName, string type = "manual", BOMCreation bomCreation = null)
    {
      if (bomCreation == null)
      {
        bomCreation = _bomCreation;
      }

      CreateProjectBOMAndPrice(type, bomCreation);

      if (type == "erpsync")
      {
        _bomdetailPage.WaitUntilStatusBackgroundInvisible();
        _bomdetailPage.WaitUntilBOMGroupingVisible();
        _bomdetailPage.ClickCheckbox(0);
        _bomdetailPage.ClickEditBomLineButton();
        _bomdetailPage.EnterCostCode(bomCreation.ErpCostCode);
        _waitHelper.PowerNap("small");
        _bomdetailPage.ClickEditBomItemsSaveButton();
        Spinners.WaitForTinyBlueSpinnerToBeInvisible();
        Spinners.WaitForWhiteBlueSpinnerToBeInvisible();
        _bomHelper.WaitForToast();
      }

      _orderHelper.StartOrderAndFillOutOrder(type);
    }

    [Then(@"BOM greater quantities are accurate")]
    public void ThenBOMGreaterQuantitiesAreAccurate()
    {
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bomCreation.ItemGreaterQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity(0));
      Assert.Equal(_bOMResults.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_bomListPage.ClickProjectNameBreadCrumb();
      //_myQuotesOrdersPage.ClickOrderNumber();
      //_setUpTearDownHelper.DeleteOrderBOMAndProject();
      //_bomdetailPage.ClickBreadcrumbProjectName();
      //_projectDetailsPage.WaitUntilCreateNewBomButtonIsVisible();
      //_spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      ////_projectHelper.DeleteAllProjects();
      _projectHelper.NavigateToProjects();
      _projectHelper.DeleteProject(_scenarioContext.ScenarioInfo.Title);
    }

    [Then(@"BOM lesser quantities are accurate")]
    public void ThenBOMLesserQuantitiesAreAccurate()
    {
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bomCreation.ItemLesserQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
      Assert.Equal(_bOMResults.ItemLesserExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity(0));
      Assert.Equal(_bOMResults.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_bomListPage.ClickProjectNameBreadCrumb();
      //_myQuotesOrdersPage.ClickOrderNumber();
      //_setUpTearDownHelper.DeleteOrderBOMAndProject();
      //_projectHelper.DeleteAllProjects();
      _projectHelper.NavigateToProjects();
      _projectHelper.DeleteProject(_scenarioContext.ScenarioInfo.Title);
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
      _setUpTearDownHelper.DeleteOrderBOMAndProject();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is deleted from the order")]
    public void ThenTheItemIsDeletedFromTheOrder()
    {
      Assert.Equal((previousItemCount - 1), _orderDetailPage.ReturnItemCount());
      _setUpTearDownHelper.DeleteOrderBOMAndProject();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the new Quote and Order are displayed")]
    public void ThenTheNewQuoteAndOrderAreDisplayed()
    {
      Assert.Equal(2, _myQuotesOrdersPage.ReturnOrderCount());
      Assert.Equal(expectedOrder, _myQuotesOrdersPage.ReturnQuoteOrderNum(0));
      Assert.Equal(expectedQuote, _myQuotesOrdersPage.ReturnQuoteOrderNum(2));
      _setUpTearDownHelper.DeleteQuoteOrderBOMProjectFromQuoteOrderList();
    }

    [Then(@"the order is created")]
    public void ThenTheOrderIsCreated()
    {
      _orderHelper.AssertOrderDetailsWithTotals();
      _orderHelper.DeleteOrder();
      _bomHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the order is created with sysque Bom")]
    public void ThenTheOrderIsCreatedWithSysqueBom()
    {
      _orderHelper.AssertOrderDetails();
      _setUpTearDownHelper.DeleteOrderBOMAndProject();
    }

    [Then(@"the order is deleted")]
    public void ThenTheOrderIsDeleted()
    {
      Assert.Equal(_projectDetailsData.NumberOfOrdersAfterDelete, _projectDetailsPage.ReturnTotalOrders());
      Assert.Equal(_messages.NoDataMessage, _projectDetailsPage.ReturnTextOrderGridNoData());
      _bomHelper.DeleteBOMFromProjectDeleteAllBomItems();
      _projectDetailsPage.WaitUntilCreateNewBomButtonIsVisible();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the order is edited")]
    public void ThenTheOrderIsEdited()
    {
      _orderHelper.AssertOrderDetailsWithTotals(true);
      _setUpTearDownHelper.DeleteOrderBOMAndProject();
    }

    [Then(@"the order is submitted")]
    public void ThenTheOrderIsSubmitted()
    {
      Assert.Equal("Submitted", _orderDetailPage.ReturnOrderStatus());
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is submitted for ERP Sync")]
    public void ThenTheOrderIsSubmittedForERPSync()
    {
      Assert.Equal("Ordered", _orderDetailPage.ReturnOrderStatus());
      Assert.Equal("ERP Sync Submitted", _orderDetailPage.ReturnErpSyncText());
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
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
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title);
    }

    [When(@"the user creates an order with sysque Bom")]
    public void WhenTheUserCreatesAnOrderWithSysqueBom()
    {
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title, "sysque", _bomCreationSysque);
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user creates a Quote then an Order")]
    public void WhenTheUserCreatesAQuoteThenAnOrder()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomCreation, _projectFields);
      CreateQuotePriceBOMCreateOrder();
    }

    [When(@"the user deletes all items from the order")]
    public void WhenTheUserDeletesAlltemsFromTheOrder()
    {
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.DeleteAllItems();
      _bomListPage.ClickProjectNameBreadCrumb();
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
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title);
      _bomListPage.ClickProjectNameBreadCrumb();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _myQuotesOrdersPage.ClickOrderNumber();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _orderHelper.DeleteOrder();
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title);
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.EditOrder();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user Navigates to Quotes and Orders List page from Project Detail page")]
    public void WhenTheUserNavigatesToQuotesAndOrdersListPageFromProjectDetailPage()
    {
      _projectHelper.NavigateToProjects();
      _projectHelper.OpenProject(_scenarioContext.ScenarioInfo.Title);
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _projectDetailsPage.ClickShowAllQuotesAndOrders();
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _myQuotesOrdersPage.WaitUntilOrderNumberIsVisible();
    }

    [When(@"the user saves and reopens order")]
    public void WhenTheUserSavesAndReopensOrder()
    {
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user sends an order to ERP")]
    public void WhenTheUserSendsAnOrderToERP()
    {
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title, "erpsync", _bomCreationErp);
      _orderHelper.SendOrder();
      _orderHelper.OrderSyncToErp();
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title, "digital");
      _orderHelper.SendOrder();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      CreateProjectBomOrder(_scenarioContext.ScenarioInfo.Title);
      _orderHelper.SendOrder();
    }

    private void CreateProjectBOMAndPrice(string type, BOMCreation bomCreation)
    {
      _setUpTearDownHelper.SetupProjectAndBOM(bomCreation, _projectFields);
      _bomHelper.InitiatePricing();
      _pricingHelper.GetPrices(type);
      _pricingHelper.WaitForBOMUpdate();
      _bomdetailPage.WaitUntilCheckBoxVisible();
    }

    private void CreateQuotePriceBOMCreateOrder()
    {
      _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
      expectedQuote = _orderDetailPage.ReturnOrderNumber();
      _orderDetailPage.ClickBackButton();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _bomdetailPage.ClickCheckbox(0);
      _bomHelper.InitiatePricing();
      _pricingHelper.GetPrices("manual");
      _pricingHelper.WaitForBOMUpdate();
      _toast.WaitForToastSuccessToBeVisible();
      _orderHelper.StartOrderAndFillOutOrder("manual");
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
    }
  }
}
