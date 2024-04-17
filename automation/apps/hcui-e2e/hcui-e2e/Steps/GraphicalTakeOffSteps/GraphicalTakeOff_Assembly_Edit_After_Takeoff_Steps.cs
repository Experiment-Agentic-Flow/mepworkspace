using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class GraphicalTakeOff_Assembly_Edit_After_Takeoff_Steps
  {
    private AssembliesHelper _assembliesHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;

    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public GraphicalTakeOff_Assembly_Edit_After_Takeoff_Steps(
        ProjectHelper projectHelper, ScenarioContext scenarioContext,
      AssertHelper assertHelper, AuditTrailPage auditTrailPage, AssembliesHelper assembliesHelper
      )

    {
      _assembliesHelper = assembliesHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
    }

    [Then(@"the quantities cannot be edited")]
    public void ThenTheQuantitiesCannotBeEdited()
    {
      _assembliesHelper.ValidateInputFieldsDisabled();
      _assembliesHelper.ValidateTheValuesCanOnlyBeEditedOnDrawingMessageIsDisplayed(contentData[33].ValidationMessage);
      _projectHelper.DeleteAllProjects();
    }
  }
}
