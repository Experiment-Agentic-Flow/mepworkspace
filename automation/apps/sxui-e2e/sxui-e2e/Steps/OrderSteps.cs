using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class OrderSteps
  {
    public int previousItemCount;

    private static List<ProjectFields> _projectFieldsDataAll;
    private BOMCreation _bOMCreation;
    private BOMDetailPage _bomdetailPage;
    private BomHelper _bOMHelper;
    private BOMListPage _bomListPage;
    private BOMResults _bOMResults;
    private Messages _messages;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private OrderDetailPage _orderDetailPage;
    private OrderHelper _orderHelper;
    private PricingHelper _pricingHelper;
    private PriceHelper _pricingSupporter;
    private ProjectFields _projectFields;
    private ProjectDetailsPage _projectDetailsPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private WebDriverManager _webDriverManager;
    private string expectedOrder;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public OrderSteps(BomHelper bOMHelper, MyQuotesOrdersPage myQuotesOrdersPage, OrderDetailPage orderDetailPage, OrderHelper orderHelper, PricingHelper pricingHelper,
                      BOMDetailPage bomdetailPage, BOMListPage bomListPage, ProjectHelper projectHelper, ScenarioContext scenarioContext,
                      WebDriverManager webDriverManager, PriceHelper pricingSupporter, ProjectDetailsPage projectDetailsPage, Spinners spinner)
    {
      _projectHelper = projectHelper;
      _bOMHelper = bOMHelper;
      _bomdetailPage = bomdetailPage;
      _myQuotesOrdersPage = myQuotesOrdersPage;
      _orderDetailPage = orderDetailPage;
      _orderHelper = orderHelper;
      _pricingHelper = pricingHelper;
      _bomdetailPage = bomdetailPage;
      _bomListPage = bomListPage;
      _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _bOMResults = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"))[0];
      _projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
      _projectFields = _projectFieldsDataAll[0];
      _scenarioContext = scenarioContext;
      _webDriverManager = webDriverManager;
      _pricingSupporter = pricingSupporter;
      _projectDetailsPage = projectDetailsPage;
      _spinner = spinner;
    }

    public void CreateOrder(string projectName, string type = "manual")
    {
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _projectHelper.CreateProject(projectName, _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.GetPrices(type);
      _pricingSupporter.WaitForBOMUpdate();
      _bomdetailPage.WaitUntilCheckBoxVisible();
      _orderHelper.FillOutOrder(type);
    }

    [Then(@"BOM greater quantities are accurate")]
    public void ThenBOMGreaterQuantitiesAreAccurate()
    {
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bOMCreation.ItemGreaterQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
      Assert.Equal("0", _bomdetailPage.ReturnOutstandingQuantity(0));
      Assert.Equal(_bOMResults.ItemExpectedNumberOfOrders, _bomdetailPage.ReturnNumberOfOrders());

      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"BOM lesser quantities are accurate")]
    public void ThenBOMLesserQuantitiesAreAccurate()
    {
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bOMCreation.ItemLesserQuantity, _bomdetailPage.ReturnOrderedQuantity(0));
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
    }

    [Then(@"the order is deleted")]
    public void ThenTheOrderIsDeleted()
    {
      _projectDetailsPage.ClickBomName();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bomdetailPage.ClickCheckbox(0);
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      Assert.Equal(_messages.NoDataMessage, _bomListPage.ReturnTextBomListNoDataElement());
      _bomListPage.ClickProjectNameBreadCrumb();
      _projectDetailsPage.WaitUntilCreateNewBomButtonIsVisible();
      Assert.Equal("0", _projectDetailsPage.ReturnTotalOrders());
      Assert.Equal(_messages.NoDataMessage, _projectDetailsPage.ReturnTextOrderGridNoData());
      Assert.Equal("0", _projectDetailsPage.ReturnTotalBomsCount());
      Assert.Equal(_messages.NoDataMessage, _projectDetailsPage.ReturnTextBomGridContainerNoData());
    }

    [Then(@"the order is edited")]
    public void ThenTheOrderIsEdited()
    {
      _orderHelper.AssertOrderDetails(true);
      //_orderHelper.DeleteAllOrders();
    }

    [Then(@"the order is submitted")]
    public void ThenTheOrderIsSubmitted()
    {
      Assert.Equal("Submitted", _orderDetailPage.ReturnOrderStatus());
      //_orderHelper.DeleteAllOrders();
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
      _orderHelper.GoToOrders();
      _orderHelper.FindOrder(expectedOrder);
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
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _myQuotesOrdersPage.ClickOrderNumber();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _orderHelper.DeleteOrder();
      _webDriverManager.WebDriver.Navigate().Refresh();
    }

    [When(@"the user deletes an order from MyQuotes & Orders")]
    public void WhenTheUserDeletesAnOrderFromMyQuotesOrders()
    {
      CreateOrder(_scenarioContext.ScenarioInfo.Title);
      expectedOrder = _orderDetailPage.ReturnOrderNumber();
      _orderHelper.SaveAndReopenOrder(expectedOrder);
      _orderHelper.DeleteOrder();
      _webDriverManager.WebDriver.Navigate().Refresh();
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
  }
}
