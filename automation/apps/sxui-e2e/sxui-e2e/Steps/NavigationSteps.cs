using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using MEP.automation.navigation.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using MEP.automation.project.TestData;
using MEP.automation.suppliers.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps
{
  [Binding]
  public class NavigationSteps
  {
    private MyBOMPage _myBOMPage;
    private MyBOMFields _myBOMFields;
    private JobAnalysisFields _jobAnalysisFields;
    private JobAnalysisPage _jobAnalysisPage;
    private ManageContractorsFields _manageContractorsFields;
    private ManageContractorsPage _manageContractorsPage;
    private MyQuoteOrderSummaryFields _myQuoteOrderSummaryFields;
    private MyQuotesOrdersPage _myQuotesOrdersPage;
    private MySuppliersFields _mySuppliersFields;
    private MySuppliersPage _mySuppliersPage;
    private NavigationPanelPage _navigationPanelPage;
    private PriceFileProcessingFields _priceFileProcessingFields;
    private PriceFileProcessingPage _priceFileProcessingPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ProjectsSummaryFields _projectsSummaryFields;
    private QuotesOrdersFields _quotesOrdersFields;
    private QuotesOrdersPage _quotesOrdersPage;
    private SearchFields _searchFields;
    private SearchPage _searchPage;
    private SettingsFields _settingsFields;
    private SettingsPage _settingsPage;
    private Spinners _spinners;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public NavigationSteps(MyBOMPage myBOMPage, MyQuotesOrdersPage myOrdersPage, NavigationPanelPage navigationPanelPage, JobAnalysisPage jobAnalysisPage,
                          ProjectHelper projectHelper, ManageContractorsPage manageContractorsPage, ProjectsPage projectsPage,
                          SearchPage searchPage, Spinners spinners, QuotesOrdersPage quotesOrdersPage, PriceFileProcessingPage priceFileProcessingPage,
                          MyQuotesOrdersPage myQuotesOrdersPage, MySuppliersPage mySuppliersPage, SettingsPage settingsPage)
    {
      _searchPage = searchPage;
      _navigationPanelPage = navigationPanelPage;
      _spinners = spinners;
      _myQuotesOrdersPage = myOrdersPage;
      _projectHelper = projectHelper;
      _manageContractorsPage = manageContractorsPage;
      _projectsPage = projectsPage;
      _jobAnalysisPage = jobAnalysisPage;
      _projectsSummaryFields = JsonConvert.DeserializeObject<List<ProjectsSummaryFields>>(File.ReadAllText(@"TestData/ProjectsSummaryData.json"))[0];
      _myQuoteOrderSummaryFields = JsonConvert.DeserializeObject<List<MyQuoteOrderSummaryFields>>(File.ReadAllText(@"TestData/MyQuoteOrderSummaryData.json"))[0];
      _searchFields = JsonConvert.DeserializeObject<List<SearchFields>>(File.ReadAllText(@"TestData/Search Data/SearchData.json"))[0];
      _settingsFields = JsonConvert.DeserializeObject<List<SettingsFields>>(File.ReadAllText(@"TestData/Settings Data/SettingsData.json"))[0];
      _manageContractorsFields = JsonConvert.DeserializeObject<List<ManageContractorsFields>>(File.ReadAllText(@"TestData/Manage Contractors Data/ManageContractorsData.json"))[0];
      _jobAnalysisFields = JsonConvert.DeserializeObject<List<JobAnalysisFields>>(File.ReadAllText(@"TestData/Job Analysis Data/JobAnalysisData.json"))[0];
      _quotesOrdersFields = JsonConvert.DeserializeObject<List<QuotesOrdersFields>>(File.ReadAllText(@"TestData/Quotes Orders Data/QuotesOrdersData.json"))[0];
      _priceFileProcessingFields = JsonConvert.DeserializeObject<List<PriceFileProcessingFields>>(File.ReadAllText(@"TestData/Price File Processing Data/PriceFileProcessingData.json"))[0];
      _myBOMFields = JsonConvert.DeserializeObject<List<MyBOMFields>>(File.ReadAllText(@"TestData/My BOM Data/MyBOMData.json"))[0];
      _mySuppliersFields = JsonConvert.DeserializeObject<List<MySuppliersFields>>(File.ReadAllText(@"TestData/My Suppliers Data/MySuppliersData.json"))[0];
      _quotesOrdersPage = quotesOrdersPage;
      _priceFileProcessingPage = priceFileProcessingPage;
      _myBOMPage = myBOMPage;
      _myQuotesOrdersPage = myQuotesOrdersPage;
      _mySuppliersPage = mySuppliersPage;
      _settingsPage = settingsPage;
    }

    [Then(@"the Job Analysis page is displayed")]
    public void ThenTheJobAnalysisPageIsDisplayed()
    {
      Assert.Equal(_jobAnalysisFields.JobAnalysisPageHeader, _jobAnalysisPage.ReturnJobAnalysisPageHeader());
      Assert.Equal(_jobAnalysisFields.ItemsHeader, _jobAnalysisPage.ReturnItemsHeader());
      Assert.Equal(_jobAnalysisFields.AltOnlyHeader, _jobAnalysisPage.ReturnAltOnlyHeader());
      Assert.Equal(_jobAnalysisFields.MainItemHeader, _jobAnalysisPage.ReturnMainItemHeader());
      Assert.Equal(_jobAnalysisFields.NoPriceHeader, _jobAnalysisPage.ReturnNoPriceHeader());
      Assert.Equal(_jobAnalysisFields.BranchHeader, _jobAnalysisPage.ReturnBranchHeader());
      Assert.Equal(_jobAnalysisFields.ContractorHeader, _jobAnalysisPage.ReturnContractorHeader());
      Assert.Equal(_jobAnalysisFields.NoMatchHeader, _jobAnalysisPage.ReturnNoMatchHeader());
      Assert.Equal(_jobAnalysisFields.PriceColumnHeader, _jobAnalysisPage.ReturnPriceColumnHeader());
      Assert.Equal(_jobAnalysisFields.RequestDateHeader, _jobAnalysisPage.ReturnRequestDateHeader());
      Assert.Equal(_jobAnalysisFields.RequestedByHeader, _jobAnalysisPage.ReturnRequestedByHeader());
      Assert.Equal(_jobAnalysisFields.RequestTypeHeader, _jobAnalysisPage.ReturnRequestTypeHeader());
      Assert.Equal(_jobAnalysisFields.IDHeader, _jobAnalysisPage.ReturnIDHeader());
      _myQuotesOrdersPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_jobAnalysisFields.AltHeader, _jobAnalysisPage.ReturnAltHeader());
    }

    [Then(@"the Manage Contractors page is displayed")]
    public void ThenTheManageContractorsPageIsDisplayed()
    {
      Assert.Equal(_manageContractorsFields.StatusDateHeader, _manageContractorsPage.ReturnStatusDateHeader());
      Assert.Equal(_manageContractorsFields.StatusHeader, _manageContractorsPage.ReturnStatusHeader());
      Assert.Equal(_manageContractorsFields.ActionsHeader, _manageContractorsPage.ReturnActionsHeader());
      Assert.Equal(_manageContractorsFields.UserHeader, _manageContractorsPage.ReturnUserHeader());
      Assert.Equal(_manageContractorsFields.ContractorNameHeader, _manageContractorsPage.ReturnContractorNameHeader());
      Assert.Equal(_manageContractorsFields.ContractorAddressHeader, _manageContractorsPage.ReturnContractorAddressHeader());
      Assert.Equal(_manageContractorsFields.ContractorGroupHeader, _manageContractorsPage.ReturnContractorGroupHeader());
      Assert.Equal(_manageContractorsFields.BranchHeader, _manageContractorsPage.ReturnBranchHeader());
      Assert.Equal(_manageContractorsFields.RelationshipGroupHeader, _manageContractorsPage.ReturnRelationshipGroupHeader());
      Assert.Equal(_manageContractorsFields.PriceColumnHeader, _manageContractorsPage.ReturnPriceColumnHeader());
      Assert.Equal(_manageContractorsFields.SupplierAddressHeader, _manageContractorsPage.ReturnSupplierAddressHeader());
      Assert.Equal(_manageContractorsFields.SupplierGroupHeader, _manageContractorsPage.ReturnSupplierGroupHeader());
    }

    [Then(@"the My Quotes and Orders Summary page is displayed")]
    public void ThenTheMyQuotesAndOrdersSummaryPageIsDisplayed()
    {
      Assert.Equal(_myQuoteOrderSummaryFields.QuoteOrderHeader, _myQuotesOrdersPage.ReturnQuoteOrderHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.SupplierHeader, _myQuotesOrdersPage.ReturnSupplierHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.TypeHeader, _myQuotesOrdersPage.ReturnTypeHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.ProjectNameHeader, _myQuotesOrdersPage.ReturnProjectNameHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.BOMNameHeader, _myQuotesOrdersPage.ReturnBOMNameHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.RequiredByDateHeader, _myQuotesOrdersPage.ReturnRequiredByDateHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.LastModifiedHeader, _myQuotesOrdersPage.ReturnLastModifiedHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.TotalCostHeader, _myQuotesOrdersPage.ReturnTotalCostHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.TotalQuantityHeader, _myQuotesOrdersPage.ReturnTotalQuantityHeader());
      Assert.Equal(_myQuoteOrderSummaryFields.ERPSyncStatusHeader, _myQuotesOrdersPage.ReturnERPSyncStatusHeader());
      _myQuotesOrdersPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_myQuoteOrderSummaryFields.StatusHeader, _myQuotesOrdersPage.ReturnStatusHeader());
    }

    [Then(@"the My Suppliers page is displayed")]
    public void ThenTheMySuppliersPageIsDisplayed()
    {
      Assert.Equal(_mySuppliersFields.StatusHeader, _mySuppliersPage.ReturnStatusHeader());
      Assert.Equal(_mySuppliersFields.SupplierNameHeader, _mySuppliersPage.ReturnSupplierNameHeader());
      Assert.Equal(_mySuppliersFields.SupplierAddressHeader, _mySuppliersPage.ReturnSupplierAddressHeader());
      Assert.Equal(_mySuppliersFields.StatusChangeDateHeader, _mySuppliersPage.ReturnStatusChangeDateHeader());
      Assert.Equal(_mySuppliersFields.ERPVendorCodeHeader, _mySuppliersPage.ReturnERPVendorCodeHeader());
    }

    [Then(@"the Price File Processing page is displayed")]
    public void ThenThePriceFileProcessingPageIsDisplayed()
    {
      Assert.Equal(_priceFileProcessingFields.FileNameHeader, _priceFileProcessingPage.ReturnFileNameHeader());
      Assert.Equal(_priceFileProcessingFields.TotalItemsHeader, _priceFileProcessingPage.ReturnTotalItemsHeader());
      Assert.Equal(_priceFileProcessingFields.SourceHeader, _priceFileProcessingPage.ReturnSourceHeader());
      Assert.Equal(_priceFileProcessingFields.ActionHeader, _priceFileProcessingPage.ReturnActionHeader());
      Assert.Equal(_priceFileProcessingFields.ProcessedItemsHeader, _priceFileProcessingPage.ReturnProcessedItemsHeader());
      Assert.Equal(_priceFileProcessingFields.ProcessedOnHeader, _priceFileProcessingPage.ReturnProcessedOnHeader());
      Assert.Equal(_priceFileProcessingFields.BranchHeader, _priceFileProcessingPage.ReturnBranchHeader());
      Assert.Equal(_priceFileProcessingFields.StatusHeader, _priceFileProcessingPage.ReturnStatusHeader());
      Assert.Equal(_priceFileProcessingFields.PriceFileProcessingPageHeader, _priceFileProcessingPage.ReturnPriceFileProcessingPageHeader());
    }

    [Then(@"the Projects Summary page is displayed")]
    public void ThenTheProjectsSummaryPageIsDisplayed()
    {
      Assert.Equal(_projectsSummaryFields.NameHeader, _projectsPage.ReturnNameHeader());
      Assert.Equal(_projectsSummaryFields.StartDateHeader, _projectsPage.ReturnStartDateHeader());
      Assert.Equal(_projectsSummaryFields.EndDateHeader, _projectsPage.ReturnEndDateHeader());
      Assert.Equal(_projectsSummaryFields.ModificationDateHeader, _projectsPage.ReturnModificationDateHeader());
      Assert.Equal(_projectsSummaryFields.ModifiedByHeader, _projectsPage.ReturnModifiedByHeader());
      Assert.Equal(_projectsSummaryFields.ProjectOwnershipHeader, _projectsPage.ReturnProjectOwnershipHeader());
    }

    [Then(@"the Quotes and Orders page is displayed")]
    public void ThenTheQuotesAndOrdersPageIsDisplayed()
    {
      Assert.Equal(_quotesOrdersFields.LineCountHeader, _quotesOrdersPage.ReturnLineCountHeader());
      Assert.Equal(_quotesOrdersFields.NeedByDateHeader, _quotesOrdersPage.ReturnNeedByDateHeader());
      Assert.Equal(_quotesOrdersFields.SubmittedByHeader, _quotesOrdersPage.ReturnSubmittedByHeader());
      Assert.Equal(_quotesOrdersFields.SubmittedOnHeader, _quotesOrdersPage.ReturnSubmittedOnHeader());
      Assert.Equal(_quotesOrdersFields.ContractorHeader, _quotesOrdersPage.ReturnContractorHeader());
      Assert.Equal(_quotesOrdersFields.DistributorBranchHeader, _quotesOrdersPage.ReturnDistributorBranchHeader());
      Assert.Equal(_quotesOrdersFields.RequestIDHeader, _quotesOrdersPage.ReturnRequestIDHeader());
      Assert.Equal(_quotesOrdersFields.RequestTypeHeader, _quotesOrdersPage.ReturnRequestTypeHeader());
      Assert.Equal(_quotesOrdersFields.ShipToHeader, _quotesOrdersPage.ReturnShipToHeader());
      Assert.Equal(_quotesOrdersFields.TotalCostHeader, _quotesOrdersPage.ReturnTotalCostHeader());
      Assert.Equal(_quotesOrdersFields.QuotesOrdersPageHeader, _quotesOrdersPage.ReturnQuotesOrdersPageHeader());
      _myQuotesOrdersPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_quotesOrdersFields.StatusHeader, _quotesOrdersPage.ReturnStatusHeader());
      Assert.Equal(_quotesOrdersFields.ActionHeader, _quotesOrdersPage.ReturnActionHeader());
    }

    [Then(@"the Search page is displayed")]
    public void ThenTheSearchPageIsDisplayed()
    {
      Assert.Equal(_searchFields.ItemSelectedCount, _searchPage.ReturnItemSelectedCount());
      Assert.Equal(_searchFields.StartMessageTitle, _searchPage.ReturnStartMessageTitle());
      Assert.Equal(_searchFields.StartMessage, _searchPage.ReturnStartMessage());
    }

    [Then(@"the Settings page is displayed")]
    public void ThenTheSettingsPageIsDisplayed()
    {
      Assert.Equal(_settingsFields.NotificationSettingsHeaderTitle, _settingsPage.ReturnNotificationSettingsHeaderTitle());
      Assert.Equal(_settingsFields.IntegrationSettingsTitle, _settingsPage.ReturnIntegrationSettingsTitle());
      Assert.Equal(_settingsFields.NotificationSettingsTitle, _settingsPage.ReturnNotificationSettingsTitle());
      Assert.Equal(_settingsFields.SettingsPageTitle, _settingsPage.ReturnSettingsPageTitle());
    }

    [Then(@"the My BOMs page is displayed")]
    public void ThenTheMyBoMsPageIsDisplayed()
    {
      Assert.Equal(_myBOMFields.NameHeader, _myBOMPage.ReturnNameHeader());
      Assert.Equal(_myBOMFields.NameHeader, _myBOMPage.ReturnNameHeader());
      Assert.Equal(_myBOMFields.DescriptionHeader, _myBOMPage.ReturnDescriptionHeader());
      Assert.Equal(_myBOMFields.SourceTypeHeader, _myBOMPage.ReturnSourceTypeHeader());
      Assert.Equal(_myBOMFields.ProjectNameHeader, _myBOMPage.ReturnProjectNameHeader());
      Assert.Equal(_myBOMFields.DateCreatedHeader, _myBOMPage.ReturnDateCreatedHeader());
      Assert.Equal(_myBOMFields.CreatedByHeader, _myBOMPage.ReturnCreatedByHeader());
      Assert.Equal(_myBOMFields.DateLastUpdatedHeader, _myBOMPage.ReturnDateLastUpdatedHeader());
    }

    [When(@"the user clicks the Job Analysis link")]
    public void WhenTheUserClicksTheJobAnalysisLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickJobAnalysisLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the Manage Contractors link")]
    public void WhenTheUserClicksTheManageContractorsLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickManageContractorsLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the My Quotes & Orders link")]
    public void WhenTheUserClicksTheMyQuotesAndOrdersLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickMyQuotesOrdersLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the My Suppliers link")]
    public void WhenTheUserClicksTheMySuppliersLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickMySuppliersLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the Price File Processing link")]
    public void WhenTheUserClicksThePriceFileProcessingLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickPriceFileProcessingLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the Projects link")]
    public void WhenTheUserClicksTheProjectsLink()
    {
      _projectHelper.NavigateToProjects();
    }

    [When(@"the user clicks the Quotes and Orders link")]
    public void WhenTheUserClicksTheQuotesAndOrdersLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickQuotesOrdersLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the Search link")]
    public void WhenTheUserClicksTheSearchLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickSearchLink();
    }

    [When(@"the user clicks the Settings link")]
    public void WhenTheUserClicksTheSettingsLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickSettingshLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [When(@"the user clicks the My BOMs link")]
    public void WhenTheUserClicksTheMyBoMsLink()
    {
      _projectsPage.IsProjectsPageVisible();
      _navigationPanelPage.ClickMyBOMsLink();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }
  }
}
