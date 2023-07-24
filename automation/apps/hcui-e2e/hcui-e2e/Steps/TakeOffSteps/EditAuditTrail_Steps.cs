using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Pages.AuditTrail;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class EditAuditTrail_Steps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private CustomItemsData _editCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[0];
    private CustomItemsData _editCountItem_2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[2];
    private CustomItemsData _editCountItem_3 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[4];
    private CustomItemsData _editLengthAndCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[6];
    private CustomItemsData _editLengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[1];
    private CustomItemsData _editLengthItem_2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[3];
    private CustomItemsData _editLengthItem_3 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/EditAuditTrail.json"))[5];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string countQuantity = "  10  ";
    private string lengthQuantity = "12.55";
    private string countQuantity_2 = "  100.00  ";

    public EditAuditTrail_Steps(AssertHelper assertHelper, AuditTrailHelper auditTrailHelper, AuditTrailPage auditTrailPage, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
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

    [When(@"the estimator selects the item in audit trail and click on delete icon")]
    public void WhenTheEstimatorSelectsTheItemInAuditTrailAndClickOnDeleteIcon()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _auditTrailHelper.DeleteItemFromAuditTrail(0);
    }

    [Then(@"the item is deleted from audit trail")]
    public void ThenTheItemIsDeletedFromAuditTrail()
    {
      Assert.Equal(0, _auditTrailPage.ReturnNoOfRowsInGrid());
    }
  }
}
