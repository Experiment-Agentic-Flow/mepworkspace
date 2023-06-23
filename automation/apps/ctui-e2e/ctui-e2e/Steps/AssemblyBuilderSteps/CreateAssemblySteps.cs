using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.TestData.AssembliesData;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderData _assemblyBuilderDataNames;
    private AssertHelper _assertHelper;
    private AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));
    private AssembliesData _assembliesData = JsonConvert.DeserializeObject<AssembliesData>(File.ReadAllText(@"../../../TestData/Assemblies/AssembliesData.json"));

    public CreateAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper, AssemblyBuilderData assemblyBuilderDataNames, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
      _assemblyBuilderDataNames = assemblyBuilderDataNames;
      _assertHelper = assertHelper;
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assemblyBuilderHelper.AddAssemblyName(_assemblyBuilderDataNames.assemblyName);
    }

    [When(@"the estimator clicks on save button")]
    public void WhenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [When(@"the estimator clicks on close button")]
    public void WhenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyBuilderDataNames.assemblyName);
      _assembliesHelper.DeleteAllFolders();
    }

    [When(@"the estimatior clicks on stay button")]
    public void WhenTheEstimatiorClicksOnStayButton()
    {
      _assemblyBuilderHelper.StayOnAssembly();
    }

    [Then(@"the estimator remains with the assembly opened")]
    public void ThenTheEstimatorRemainsWithTheAssemblyOpened()
    {
      _assertHelper.AssertHelper_AssemblyBuilderPageOpened();
    }

    [When(@"the estimatior clicks on leave button")]
    public void WhenTheEstimatiorClicksOnLeaveButton()
    {
      _assemblyBuilderHelper.CancelCreateAssembly();
    }

    [Then(@"the estimator cancels creation of the assembly")]
    public void ThenTheEstimatorCancelsCreationOfTheAssembly()
    {
      _assertHelper.AssertHelper_NoAssemblyCardPresent(_assembliesData.noAssemblyMessage);
    }

    [When(@"the estimatior clicks on x button")]
    public void WhenTheEstimatiorClicksOnXButton()
    {
      _assemblyBuilderHelper.CloseAssemblyDialog();
    }

  }
}
