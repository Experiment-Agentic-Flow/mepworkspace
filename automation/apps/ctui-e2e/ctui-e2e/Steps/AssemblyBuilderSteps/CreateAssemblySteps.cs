using MEP.automation.assemblyLibrary.Helpers;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssertHelper _assertHelper;
    private WebDriverManager _webDriverManager;

    public CreateAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assemblyBuilderHelper.AddAssemblyName(_assemblyLibraryData.assemblyName);
    }

    [When(@"the estimatior clicks on leave button")]
    public void WhenTheEstimatiorClicksOnLeaveButton()
    {
      _assemblyBuilderHelper.CancelCreateAssembly();
    }

    [When(@"the estimatior clicks on stay button")]
    public void WhenTheEstimatiorClicksOnStayButton()
    {
      _assemblyBuilderHelper.StayOnAssembly();
    }

    [When(@"the estimatior clicks on x button")]
    public void WhenTheEstimatiorClicksOnXButton()
    {
      _assemblyBuilderHelper.CloseAssemblyDialog();
    }

    [When(@"the estimator clicks on close button")]
    public void WhenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [When(@"the estimator clicks on save button")]
    public void WhenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyLibraryData.assemblyName);
    }

    [Then(@"the estimator cancels creation of the assembly")]
    public void ThenTheEstimatorCancelsCreationOfTheAssembly()
    {
      _assertHelper.AssertHelper_NoAssemblyCardPresent(_assemblyLibraryData.noAssemblyMessage);
    }

    [Then(@"the estimator remains with the assembly opened")]
    public void ThenTheEstimatorRemainsWithTheAssemblyOpened()
    {
      _assertHelper.AssertHelper_AssemblyBuilderPageOpened();
    }
  }
}
