using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TechTalk.SpecFlow;
using hcui_e2e.Steps.ProFeatureSteps;
using hcui_e2e.Pages.FavoritesLists;
using Xunit;

namespace hcui_e2e.Steps.LaborSteps
{
  [Binding]
  public class LaborManualTakeoffStep
  {
    private AssemblyManualTakeoffStep _assemblyManualTakeoffStep;

    public LaborManualTakeoffStep(AssemblyManualTakeoffStep assemblyManualTakeoffStep)
    {
      _assemblyManualTakeoffStep = assemblyManualTakeoffStep;
    }
    [When(@"the estimator creates estimate with labor(.*) and electrical and does non graphical takeoff from Custom Item")]
    public void WhenTheEstimatorCreatesEstimateWithLaborAndElectricalAndDoesNonGraphicalTakeoffFromCustomItem(int p0)
    {
      _assemblyManualTakeoffStep.CreateItemLibraryToBeUsedInAssembly();
      _assemblyManualTakeoffStep.CreateAssemblyFromCustomLibrary();
    }

    [Then(@"the labor(.*) is displayed in takeoff popup and audit trail and summary and closeout final pricing")]
    public void ThenTheLaborIsDisplayedInTakeoffPopupAndAuditTrailAndSummaryAndCloseoutFinalPricing(int p0)
    {
      throw new PendingStepException();
    }
  }
}
