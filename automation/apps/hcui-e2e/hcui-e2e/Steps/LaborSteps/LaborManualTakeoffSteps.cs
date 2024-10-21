using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using hcui_e2e.Helpers.Common;
using TechTalk.SpecFlow;
using hcui_e2e.Steps.ProFeatureSteps;
using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Pages.ContentSearch; 
using hcui_e2e.Pages.Takeoff;
using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
using MEP.automation.core.Pages;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using MEP.automation.quantityTakeoff.Configs;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.AuditTrail;
using Xunit;
using MEP.automation.core.Helpers;
using MEP.automation.core;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;

namespace hcui_e2e.Steps.LaborSteps
{
  [Binding]
  public class LaborManualTakeoffStep
  {
    private AssemblyManualTakeoffStep _assemblyManualTakeoffStep;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemsPage _itemsPage;
    private AddAssemblyPage _addAssemblyPage;
    private CommonHelper _commonHelper;
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private AuditTrailPage _auditTrailPage;
    private TakeoffPage _takeoffPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private string quantity = "10";
    private string customLibrary = "Custom Library";
    private AssertHelper _assertHelper;
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<EstimateLineItemData> proLicenseSummaryGridData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseSummaryGridData.json"));

    public LaborManualTakeoffStep(AssemblyManualTakeoffStep assemblyManualTakeoffStep, CommonHelper commonHelper, AssembliesHelper assembliesHelper, ItemLibraryHelper itemLibraryHelper,
      WebDriverManager webDriverManager, ContentSearchPage contentSearchPage, AssemblyBuilderPage assemblyBuilderPage, Spinners spinners,
      WaitHelper waitHelper, ItemsPage itemsPage,
      TakeoffPage takeoffPage, AddAssemblyPage addAssemblyPage, Spinners spinner, AuditTrailPage auditTrailPage)
    {
      _assemblyManualTakeoffStep = assemblyManualTakeoffStep;
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _takeoffPage = takeoffPage;
      _addAssemblyPage = addAssemblyPage;
      _auditTrailPage = auditTrailPage;
      _itemsPage = itemsPage;
      _spinner = spinner;
      _contentSearchPage= contentSearchPage;
      _assemblyBuilderPage= assemblyBuilderPage;
    }
    [When(@"the estimator creates estimate with labor(.*) and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem(int p0)
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[2], quantity);
    }

    [Then(@"the labor(.*) is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing(int p0)
    {
      AssertHelper_Labor();
    }

    #region private methods
    private void AssertHelper_Labor()
    {
      Assert.Equal(proLicenseSummaryGridData[4].Labor1, _takeoffPage.ReturnTextForLaborValue());
      CreateAssemblyFromAuditTrail();
      Assert.Equal(proLicenseSummaryGridData[4].Labor1, _itemsPage.ReturnTextForLabor(0));
    }
    private void CreateAssemblyFromAuditTrail()
    {
      _auditTrailPage.ClickAssembliesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _contentSearchPage.ClickRow2Drilldown();
      _contentSearchPage.ClickRow3Drilldown();
      _contentSearchPage.ClickFirstDataRowForAssemblies();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
      _addAssemblyPage.ClickAddButton();
      _assemblyBuilderPage.ClickDropdownArrow(1);
      _assemblyBuilderPage.SelectContentSource(customLibrary);
      _assemblyBuilderPage.SearchItemByIndex(_assemblyBuilderData.catalogNumber, 1);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCustomLibraryCatalogNumber(_assemblyBuilderData.catalogNumber);
    }
    #endregion private methods
  }
}
