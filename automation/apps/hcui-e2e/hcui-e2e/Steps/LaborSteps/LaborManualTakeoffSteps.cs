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
using hcui_e2e.Helpers.AuditTrail;
using Xunit;
using MEP.automation.core.Helpers;
using MEP.automation.core;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using hcui_e2e.Pages.Summary;
using Xunit.Sdk;
using System.Reflection;

namespace hcui_e2e.Steps.LaborSteps
{
  [Binding]
  public class LaborManualTakeoffStep
  {
    private AssemblyManualTakeoffStep _assemblyManualTakeoffStep;
    private AuditTrailHelper _auditTrailHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemsPage _itemsPage;
    private AddAssemblyPage _addAssemblyPage;
    private CommonHelper _commonHelper;
    private AssembliesHelper _assembliesHelper;
    private SummaryPage _summaryPage;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private ContentSearchPage _contentSearchPage;
    private NavigationMenuPage _navigationMenuPage;
    private Spinners _spinner;
    private AuditTrailPage _auditTrailPage;
    private TakeoffPage _takeoffPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private string customLibrary = "Custom Library";
    private int[] xyCoords = { 0, 0, 500, 0 };
    private AssertHelper _assertHelper;
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<EstimateLineItemData> proLicenseSummaryGridData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseSummaryGridData.json"));
    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
     (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));

    public LaborManualTakeoffStep(AssemblyManualTakeoffStep assemblyManualTakeoffStep, CommonHelper commonHelper, AssembliesHelper assembliesHelper, ItemLibraryHelper itemLibraryHelper,
      WebDriverManager webDriverManager, ContentSearchPage contentSearchPage, AssemblyBuilderPage assemblyBuilderPage, Spinners spinners,
      WaitHelper waitHelper, ItemsPage itemsPage, AuditTrailHelper auditTrailHelper, NavigationMenuPage navigationMenuPage,
      TakeoffPage takeoffPage, AddAssemblyPage addAssemblyPage, Spinners spinner, AuditTrailPage auditTrailPage, SummaryPage summaryPage)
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
      _contentSearchPage = contentSearchPage;
      _assemblyBuilderPage = assemblyBuilderPage;
      _assembliesHelper = assembliesHelper;
      _auditTrailHelper = auditTrailHelper;
      _navigationMenuPage = navigationMenuPage;
      _summaryPage = summaryPage;
    }
    [When(@"the estimator creates estimate with labor one and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborOneAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [Then(@"the labor one is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborOneIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor1);
    }

    [When(@"the estimator creates estimate with labor two and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborTwoAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLabor2TakeOffWithoutDrawings();
    }

    [Then(@"the labor two is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborTwoIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor2);
    }

    [When(@"the estimator creates estimate with labor three and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborThreeAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLabor3TakeOffWithoutDrawings();
    }

    [Then(@"the labor three is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborThreeIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor3);
    }

    [When(@"the estimator creates estimate with neca normal and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaNormalAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
    }

    [Then(@"the neca normal is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaNormalIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaNormal);
    }

    [When(@"the estimator creates estimate with neca difficult and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaDifficultAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECADifficultTakeOffWithoutDrawings();
    }

    [Then(@"the neca difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaDifficultIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaDifficult);
    }

    [When(@"the estimator creates estimate with neca very difficult and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaVeryDifficultAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECAVeryDifficultTakeOffWithoutDrawings();
    }

    [Then(@"the neca very difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaVeryDifficultIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaVeryDifficult);
    }

    #region private methods
    private void AssertHelper_VerifyLaborValues(string labor)
    {
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
      Assert.Equal(labor, _itemsPage.ReturnTextForLabor(0));
      CreateAssemblyFromAuditTrail();
      Assert.Equal(labor, _itemsPage.ReturnTextForLabor(0));
      _addAssemblyPage.ClickClosePanel();
      _commonHelper.CommonStepsToEnterDataInTakeoffPanel(proLicenseAuditTrailData[0], proLicenseAuditTrailData[0].Quantity, true);
      _commonHelper.CommonStepsAfterTakeoff();
      _auditTrailHelper.SelectAnAssemblyToEdit(0);
      CommonStepsToVerifyLaborValue(0);
      Assert.Equal(labor, _itemsPage.ReturnTextForLabor(0));
      _addAssemblyPage.ClickClosePanel();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      Assert.Equal(labor, _summaryPage.ReturnTextForLabor(0));
    }
    private void CreateAssemblyFromAuditTrail()
    {
      _assembliesHelper.SearchForAssembly(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
      CommonStepsToVerifyLaborValue(1);
    }
    private void CommonStepsToVerifyLaborValue(int index)
    {
      _addAssemblyPage.ClickAddButton();
      _assemblyBuilderPage.ClickDropdownArrow(index);
      _assemblyBuilderPage.SelectContentSource(customLibrary);
      _assemblyBuilderPage.SearchItemByIndex(_assemblyBuilderData.catalogNumber, index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCustomLibraryCatalogNumber(_assemblyBuilderData.catalogNumber);
    }
   
    #endregion private methods
  }
}
