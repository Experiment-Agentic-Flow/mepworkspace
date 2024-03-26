using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Helpers;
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
    private BOMDetailPage _bomdetailPage;
    private BomHelper _bomHelper;
    private BOMListPage _bomListPage;
    private BOMResults _bOMResults;
    private Messages _messages;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private PricingHelper _pricingHelper;
    private PriceHelper _pricingSupporter;
    private ProjectDetailsData _projectDetailsData;
    private ProjectDetailsPage _projectDetailsPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private SetUpTearDownHelper _setUpTearDownHelper;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private string expectedOrder;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public OrderSteps(BomHelper bOMHelper, MyQuotesOrdersPage myQuotesOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, PricingHelper pricingHelper,
                      BOMDetailPage bomdetailPage, BOMListPage bomListPage, ProjectHelper projectHelper, ScenarioContext scenarioContext,
                      PriceHelper pricingSupporter, ProjectDetailsPage projectDetailsPage,
                      SetUpTearDownHelper setUpTearDownHelper, WaitHelper waitHelper, WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _projectHelper = projectHelper;
      _bomHelper = bOMHelper;
      _bomdetailPage = bomdetailPage;
      _myQuotesOrdersPage = myQuotesOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _pricingHelper = pricingHelper;
      _bomdetailPage = bomdetailPage;
      _bomListPage = bomListPage;
      _bomCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _bomCreationErp = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[9];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _bOMResults = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"))[0];
      _projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
      _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"))[0];
      _projectFields = _projectFieldsDataAll[0];
      _scenarioContext = scenarioContext;
      _pricingSupporter = pricingSupporter;
      _projectDetailsPage = projectDetailsPage;
      _setUpTearDownHelper = setUpTearDownHelper;
      _waitHelper = waitHelper;
      _webDriverManager = WebDriverManager;
    }

    public void CreateErpOrder(string projectName, string type = "erpsync")
    {
      CreateProjectBOMAndPrice(type);
      _bomdetailPage.WaitUntilStatusBackgroundInvisible();
      _bomdetailPage.WaitUntilBOMGroupingVisible();
      _bomdetailPage.ClickCheckbox(0);
      _bomdetailPage.ClickEditBomLineButton();
      _bomdetailPage.EnterCostCode(_bomCreationErp.ErpCostCode);
      _waitHelper.PowerNap("small");
      _bomdetailPage.ClickEditBomItemsSaveButton();
      Spinners.WaitForTinyBlueSpinnerToBeInvisible();
      Spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _bomHelper.WaitForToast();
      _orderHelper.FillOutOrder(type);
    }

      public void CreateOrder(string projectName, string type = "manual")
    {
      CreateProjectBOMAndPrice(type);
      _orderHelper.FillOutOrder(type);
    }

    private void CreateProjectBOMAndPrice(string projectType)
    {
      if (projectType == "erpsync") _setUpTearDownHelper.SetupProjectAndBOM(_bomCreationErp, _projectFields);
      else _setUpTearDownHelper.SetupProjectAndBOM(_bomCreation, _projectFields);
      _bomHelper.InitiatePricing();
      _pricingHelper.GetPrices(projectType);
      _pricingSupporter.WaitForBOMUpdate();
      _bomHelper.WaitForToast();
      _bomdetailPage.WaitUntilCheckBoxVisible();
    }

    [Then(@"BOM greater quantities are accurate")]
    public void ThenBOMGreaterQuantitiesAreAccurate()
    {
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bomCreation.ItemGreaterQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity(0));
      Assert.Equal(_bOMResults.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"BOM lesser quantities are accurate")]
    public void ThenBOMLesserQuantitiesAreAccurate()
    {
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bomCreation.ItemLesserQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
      Assert.Equal(_bOMResults.ItemLesserExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity(0));
      Assert.Equal(_bOMResults.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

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
      _orderHelper.AssertOrderDetails(true);
      //_orderHelper.DeleteAllOrders();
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
      //_orderHelper.DeleteOrder();
      //_waitHelper.PowerNap("small");
      //_webDriverManager.WebDriver.Navigate().Refresh();
      //_bomdetailPage.ClickBreadcrumbProjectName();
      //_projectDetailsPage.ClickShowAllBomsButton();
      //_bomHelper.DeleteBomFromBomList();
      //_projectHelper.NavigateToProjects();
      //_projectHelper.DeleteProject(_scenarioContext.ScenarioInfo.Title);
      _setUpTearDownHelper.DeleteOrderBOMAndProject();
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
      CreateOrder(_scenarioContext.ScenarioInfo.Title);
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
      CreateOrder(_scenarioContext.ScenarioInfo.Title);
      _bomListPage.ClickProjectNameBreadCrumb();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _myQuotesOrdersPage.ClickOrderNumber();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _orderHelper.DeleteOrder();
    }

    [When(@"the user edits an order")]
    public void WhenTheUserEditsAnOrder()
    {
      CreateOrder(_scenarioContext.ScenarioInfo.Title);
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.EditOrder();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user saves and reopens order")]
    public void WhenTheUserSavesAndReopensOrder()
    {
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
    }

    [When(@"the user submits a digital order")]
    public void WhenTheUserSubmitsADigitalOrder()
    {
      CreateOrder(_scenarioContext.ScenarioInfo.Title, "digital");
      _orderHelper.SendOrder();
    }

    [When(@"the user submits an order")]
    public void WhenTheUserSubmitsAnOrder()
    {
      CreateOrder(_scenarioContext.ScenarioInfo.Title);
      _orderHelper.SendOrder();
    }

    [When(@"the user sends an order to ERP")]
    public void WhenTheUserSendsAnOrderToERP()
    {
      CreateErpOrder(_scenarioContext.ScenarioInfo.Title, "erpsync");
      _orderHelper.SendOrder();
      _orderHelper.OrderSyncToErp();
    }
  }
}
