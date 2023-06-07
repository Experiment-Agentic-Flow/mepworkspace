using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.Assemblies
{
  [Binding]
  public class DeleteAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssemblyBuilderData _assemblyBuilderDataNames;
    private AssembliesData _assembliesData = JsonConvert.DeserializeObject<AssembliesData>(File.ReadAllText(@"../../../TestData/Assemblies/AssembliesData.json"));
    public DeleteAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssemblyBuilderData assemblyBuilderDataNames)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _assemblyBuilderDataNames = assemblyBuilderDataNames;
    }
    [When(@"the estimator clicks on delete button")]
    public void WhenTheEstimatorClicksOnDeleteButton()
    {
      _assembliesHelper.DeleteAssembly();
    }

    [Then(@"the assembly is deleted")]
    public void ThenTheAssemblyIsDeleted()
    {
      _assertHelper.AssertHelper_NoAssemblyCardPresent(_assembliesData.noAssemblyMessage);
    }
  
    [When(@"the estimator cancel deleting assembly")]
    public void WhenTheEstimatorCancelDeletingAssembly()
    {
      _assembliesHelper.CancelDeletingAssembly();
    }

    [Then(@"the assembly is not deleted")]
    public void ThenTheAssemblyIsNotDeleted()
    {
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyBuilderDataNames.assemblyName);
      _assembliesHelper.DeleteAllFolders();

    }

  }
}
