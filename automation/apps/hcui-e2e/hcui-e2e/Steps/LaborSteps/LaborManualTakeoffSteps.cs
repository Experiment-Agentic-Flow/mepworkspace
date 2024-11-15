using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.Steps.ProFeatureSteps;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.LaborSteps
{
  [Binding]
  public class LaborManualTakeoffStep
  {
    private AssemblyManualTakeoffStep _assemblyManualTakeoffStep;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private AuditTrailHelper _auditTrailHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemsPage _itemsPage;
    private AddAssemblyPage _addAssemblyPage;
    private CommonHelper _commonHelper;
    private AssembliesHelper _assembliesHelper;
    private SummaryPage _summaryPage;
    private ContentSearchPage _contentSearchPage;
    private NavigationMenuPage _navigationMenuPage;
    private Spinners _spinner;
    private string customLibrary = "Custom Library";
    private int[] xyCoords = { 0, 0, 500, 0 };

    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<EstimateLineItemData> proLicenseSummaryGridData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
      (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseSummaryGridData.json"));
    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
     (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));

    public LaborManualTakeoffStep(AssemblyManualTakeoffStep assemblyManualTakeoffStep, CommonHelper commonHelper,
     AssembliesHelper assembliesHelper, ItemLibraryHelper itemLibraryHelper, ContentSearchPage contentSearchPage,
     AssemblyBuilderPage assemblyBuilderPage, Spinners spinners, ItemsPage itemsPage, AuditTrailHelper auditTrailHelper,
     NavigationMenuPage navigationMenuPage, AddAssemblyPage addAssemblyPage, SummaryPage summaryPage)
    {
      _assemblyManualTakeoffStep = assemblyManualTakeoffStep;
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _itemsPage = itemsPage;
      _addAssemblyPage = addAssemblyPage;
      _contentSearchPage = contentSearchPage;
      _assemblyBuilderPage = assemblyBuilderPage;
      _assembliesHelper = assembliesHelper;
      _auditTrailHelper = auditTrailHelper;
      _navigationMenuPage = navigationMenuPage;
      _summaryPage = summaryPage;
      _spinner = spinners;
    }
    [When(@"the estimator creates estimate with labor one and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborOneAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the labor one is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborOneIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor, _itemsPage.ReturnTextForLabor(0));
    }

    [When(@"the estimator creates estimate with labor two and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborTwoAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("ElectricalLabor2");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the labor two is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborTwoIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor2, _itemsPage.ReturnTextForLabor2(0));
    }

    [When(@"the estimator creates estimate with labor three and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborThreeAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("ElectricalLabor3");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the labor three is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborThreeIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].Labor3, _itemsPage.ReturnTextForLabor3(0));
    }

    [When(@"the estimator creates estimate with neca normal and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaNormalAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the neca normal is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaNormalIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaNormal, _itemsPage.ReturnTextForNECANormal(0));
    }

    [When(@"the estimator creates estimate with neca difficult and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaDifficultAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECADifficultTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the neca difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaDifficultIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaDifficult, _itemsPage.ReturnTextForNECADifficult(0));
    }

    [When(@"the estimator creates estimate with neca very difficult and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithNecaVeryDifficultAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillNECAVeryDifficultTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [Then(@"the neca very difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheNecaVeryDifficultIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing()
    {
      AssertHelper_VerifyLaborValues(proLicenseSummaryGridData[4].NecaVeryDifficult, _itemsPage.ReturnTextForNECAVeryDifficult(0));
    }

    [When(@"the estimator creates estimate with labor one and mechanical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborOneAndMechanicalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor1", true);
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [When(@"the estimator creates estimate with labor two and mechanical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborTwoAndMechanicalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor2", true);
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }

    [When(@"the estimator creates estimate with labor three and mechanical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborThreeAndMechanicalAndDoesNonGraphicalTakeoffFromCustomItem()
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor3", true);
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[2].Source);
    }


    #region private methods
    private void AssertHelper_VerifyLaborValues(string actualText, string expectedText)
    {
      Assert.Equal(actualText, expectedText);
      CreateAssemblyFromAuditTrail();
      Assert.Equal(actualText, expectedText);
      _addAssemblyPage.ClickClosePanel();
      _commonHelper.CommonStepsToEnterDataInTakeoffPanel(proLicenseAuditTrailData[0], proLicenseAuditTrailData[0].Quantity, true);
      _commonHelper.CommonStepsAfterTakeoff();
      _auditTrailHelper.SelectAnAssemblyToEdit(0);
      CommonStepsToSelectTheItem(0);
      Assert.Equal(actualText, expectedText);
      _addAssemblyPage.ClickClosePanel();
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      Assert.Equal(actualText, _summaryPage.ReturnTextForLabor(0));
    }
    private void CreateAssemblyFromAuditTrail()
    {
      _assembliesHelper.SearchForAssembly(proLicenseAuditTrailData[0].Source, proLicenseAuditTrailData[0].SearchString);
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
      CommonStepsToSelectTheItem(1);
    }
    private void CommonStepsToSelectTheItem(int index)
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
