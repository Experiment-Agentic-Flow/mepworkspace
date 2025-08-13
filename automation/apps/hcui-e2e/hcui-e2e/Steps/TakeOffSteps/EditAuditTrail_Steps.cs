using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class EditAuditTrail_Steps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private EstimateLineItemData _editCountItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[0];
    private EstimateLineItemData _editCountItem_2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[2];
    private EstimateLineItemData _editCountItem_3 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[4];
    private EstimateLineItemData _editLengthAndCountItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[6];
    private EstimateLineItemData _editLengthItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[1];
    private EstimateLineItemData _editLengthItem_2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[3];
    private EstimateLineItemData _editLengthItem_3 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[5];
    private List<EstimateLineItemData> auditTrailDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/UpdateAuditTrail.json"));
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;
    private string countQuantity = "  10  ";
    private string countQuantity_2 = "  100.00  ";
    private string lengthQuantity = "12.55";
    private WaitHelper _waitHelper;
    private CommonHelper _commonHelper;

    public EditAuditTrail_Steps(AssertHelper assertHelper, AuditTrailHelper auditTrailHelper,
      AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, ScenarioContext scenarioContext, Spinners spinners,
      WaitHelper waitHelper, CommonHelper commonHelper)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _waitHelper = waitHelper;
      _commonHelper = commonHelper;
    }

    [Then(@"the count based custom item after the edit is displayed in audit trail grid")]
    public void ThenTheCountBasedCustomItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCountItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count based trade service item after the edit is displayed in audit trail grid")]
    public void ThenTheCountBasedTradeServiceItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCountItem_2, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based trade service item after the edit is displayed in audit trail grid")]
    public void ThenTheLengthBasedTradeServiceItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editLengthItem_2, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count based Assembly item after the edit is displayed in audit trail grid")]
    public void ThenTheCountBasedAssemblyItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editCountItem_3, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based Assembly item after the edit is displayed in audit trail grid")]
    public void ThenTheLengthBasedAssemblyItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editLengthItem_3, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count and length based Assembly item after the edit is displayed in audit trail grid")]
    public void ThenTheCountAndLengthBasedAssemblyItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editLengthAndCountItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based custom item after the edit is displayed in audit trail grid")]
    public void ThenTheLengthBasedCustomItemAfterTheEditIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _editLengthItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator edits the quantity of the count based custom item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheCountBasedCustomItem()
    {
      _auditTrailHelper.EditCountQuantityFromAuditTrail(countQuantity, 0);
    }

    [When(@"the estimator edits the WBS in audit trail grid")]
    public void WhenTheEstimatorEditsTheWbsOfTheCountBasedCustomItem()
    {
      string wbsTag = "NEW_WBS";

      _auditTrailHelper.EditWbsFromAuditTrail(wbsTag);
    }

    [When(@"the estimator edits the quantity of the count based Assembly item")]
    [When(@"the estimator edits the quantity of the count based trade service item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheCountBasedTradeServiceItem()
    {
      _auditTrailHelper.EditCountQuantityFromAuditTrail(countQuantity_2, 0);
    }

    [When(@"the estimator edits the quantity of the length based Assembly item")]
    [When(@"the estimator edits the quantity of the length based custom item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheLengthBasedCustomItem()
    {
      _auditTrailHelper.EditLengthQuantityFromAuditTrail(lengthQuantity, 0);
    }

    [When(@"the estimator edits the quantity of the count and length based Assembly item")]
    public void WhenTheEstimatorEditsTheQuantityOfTheCountAndLengthBasedAssemblyItem()
    {
      _auditTrailHelper.EditCountAndLengthQuantityFromAuditTrail(countQuantity_2, lengthQuantity, 0);
    }

    [When(@"the estimator selects the item in audit trail and click on delete icon in Graphical")]
    public void WhenTheEstimatorSelectsTheItemInAuditTrailAndClickOnDeleteIconInGraphical()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.ClickColumnPicker();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailHelper.DeleteItemsFromAuditTrail(1);
    }

    [When(@"the estimator selects the item in audit trail and click on delete icon")]
    public void WhenTheEstimatorSelectsTheItemInAuditTrailAndClickOnDeleteIcon()
    {
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.ClickColumnPicker();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailHelper.DeleteItemsFromAuditTrail(1);
    }

    [When(@"the estimator selects the custom item in audit trail and click on delete icon")]
    public void WhenTheEstimatorSelectsTheCustomItemInAuditTrailAndClickOnDeleteIcon()
    {
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.ClickColumnPicker();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailHelper.DeleteItemsFromAuditTrail(2);
    }

    [When(@"the estimator selects scale as OneSixteenthToOne")]
    public void WhenEstimatorSelectsScaleAsOneSixteenthToOne()
    {
      _commonHelper.CommonStepsToChangeTheCanvasScaleInGraphicalTakeoff();
    }

    [Then(@"the updated count based Custom item is displayed in audit trail")]
    public void ThenTheUpdatedCountBasedCustomItemIsDisplayedInAuditTrail()
    {
      var _countBasedCustomItem = auditTrailDataList[0];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("count based Custom Item", _countBasedCustomItem);
    }

    [Then(@"the updated length based Custom item is displayed in audit trail")]
    public void ThenTheUpdatedLengthBasedCustomItemIsDisplayedInAuditTrail()
    {
      var _lengthBasedCustomItem = auditTrailDataList[1];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length based Custom Item", _lengthBasedCustomItem);
    }

    [Then(@"the updated count based Trade Service item is displayed in audit trail")]
    public void ThenTheUpdatedCountBasedTradeServiceItemIsDisplayedInAuditTrail()
    {
      var _countBasedTradeServiceItem = auditTrailDataList[2];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("count based Trade Service Item", _countBasedTradeServiceItem);
    }

    [Then(@"the updated length based Trade Service item is displayed in audit trail")]
    public void ThenTheUpdatedLengthBasedTradeServiceItemIsDisplayedInAuditTrail()
    {
      var _lengthBasedTradeServiceItem = auditTrailDataList[3];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length based Trade Service Item", _lengthBasedTradeServiceItem);
    }

    [Then(@"the updated count only Assembly item is displayed in audit trail")]
    public void ThenTheUpdatedCountOnlyAssemblyItemIsDisplayedInAuditTrail()
    {
      var _countOnlyAssemblyItem = auditTrailDataList[4];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the updated length only Assembly item is displayed in audit trail")]
    public void ThenTheUpdatedLengthOnlyAssemblyItemIsDisplayedInAuditTrail()
    {
      var _lengthOnlyAssemblyItem = auditTrailDataList[5];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length only Assembly Item", _lengthOnlyAssemblyItem);
    }

    [Then(@"the updated length and count only Assembly item is displayed in audit trail")]
    public void ThenTheUpdatedLengthAndCountAssemblyItemIsDisplayedInAuditTrail()
    {
      var _lengthAndCountAssemblyItem = auditTrailDataList[6];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length and count based Assembly Item", _lengthAndCountAssemblyItem);
    }

    [Then(@"the updated count based Item Library is displayed audit trail")]
    public void ThenTheUpdatedCountBasedItemLibraryIsDisplayedInAuditTrail()
    {
      var _countBasedItemLibraryItem = auditTrailDataList[7];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("count based Item Library Item", _countBasedItemLibraryItem);
    }

    [Then(@"the updated length based Item Library is displayed audit trail")]
    public void ThenTheUpdatedLengthBasedItemLibraryIsDisplayedInAuditTrail()
    {
      var _lengthBasedItemLibraryItem = auditTrailDataList[8];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length based Item Library Item", _lengthBasedItemLibraryItem);
    }

    [Then(@"the updated count based Trade Service item from Favorites is displayed in audit trail")]
    public void ThenTheUpdatedCountBasedTradeServiceItemFromFavoritesIsDisplayedInAuditTrail()
    {
      var _countBasedFavoritesItem = auditTrailDataList[9];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("count based Favorites Item", _countBasedFavoritesItem);
    }

    [Then(@"the updated length based Trade Service item from Favorites is displayed in audit trail")]
    public void ThenTheUpdatedLengthBasedTradeServiceItemFromFavoritesIsDisplayedInAuditTrail()
    {
      var _lengthBasedFavoritesItem = auditTrailDataList[10];
      _auditTrailHelper.CommonStepsToVerifyTheScaleChangeInAuditTrailGrid("length based Favorites Item", _lengthBasedFavoritesItem);
    }

    [Then(@"the item is deleted from audit trail")]
    public void ThenTheItemIsDeletedFromAuditTrail()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
    }
  }
}
