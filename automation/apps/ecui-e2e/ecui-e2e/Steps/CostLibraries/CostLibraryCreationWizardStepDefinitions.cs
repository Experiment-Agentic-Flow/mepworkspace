using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.CostLibraries;
using TechTalk.SpecFlow;
using Xunit;


namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class CostLibraryCreationWizardStepDefinitions
  {
  
    private ScenarioContext _scenarioContext;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibrariesHelper _costLibrariesHelper;


    public CostLibraryCreationWizardStepDefinitions(ScenarioContext scenarioContext,
      CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibrariesHelper costLibrariesHelper)
    {
      _scenarioContext = scenarioContext;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibrariesHelper = costLibrariesHelper;
    }

    [When(@"the user clicks the create button in the cost library creation wizard")]
    public void WhenTheUserClicksTheCreateButtonInTheCostLibraryCreationWizard()
    {
      _costLibrariesHelper.CreateNewCostLibrary();
    }

    [Then(@"the cost library is created")]
    public void ThenTheCostLibraryIsCreated()
    {
      _scenarioContext["costLibraryName"] = _costLibraryCreationWizardPage.GetCostLibraryName();
      string actualName = _costLibraryCreationWizardPage.GetCostLibraryName();
      Assert.Equal(_scenarioContext["costLibraryName"], actualName);
    }
  }
}

