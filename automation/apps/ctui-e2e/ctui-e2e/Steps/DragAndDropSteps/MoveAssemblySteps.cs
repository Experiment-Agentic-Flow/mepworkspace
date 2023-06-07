using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public class MoveAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesDataNames;
    private AssemblyBuilderData _assemblyBuilderDataNames;

    private AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));

    public MoveAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, AssertHelper assertHelper, AssembliesData assembliesDataNames, AssemblyBuilderData assemblyBuilderDataNames)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
      _assertHelper = assertHelper;
      _assembliesDataNames = assembliesDataNames;
      _assemblyBuilderDataNames = assemblyBuilderDataNames;
    }

    [Given(@"the estimator adds an unique folder")]
    public void GivenTheEstimatorAddsAnUniqueFolder()
    {
      _assembliesHelper.AddFolder(_assembliesDataNames.folderUniqueName);
    }

    [Given(@"the estimator creates an assembly")]
    public void GivenTheEstimatorCreatesAnAssembly()
    {
      _assembliesHelper.CreateAssembly(_assemblyBuilderDataNames.assemblyName, _assemblyBuilderData.itemName);
    }

    [Given(@"the estimator selects an assembly")]
    public void GivenTheEstimatorSelectsAnAssembly()
    {
      _assembliesHelper.SelectAssembly(0);
    }

    [When(@"the estimator moves an assembly into another folder")]
    public void WhenTheEstimatorMovesAnAssemblyIntoAnotherFolder()
    {
      _assembliesHelper.MoveAssemblyIntoAnotherFolder();
    }

    [Then(@"the assembly is present in the destination folder")]
    public void ThenTheAssemblyIsPresentInTheDestinationFolder()
    {
      _assembliesHelper.SelectFolder(1);
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyBuilderDataNames.assemblyName);
      _assembliesHelper.DeleteAllFolders();
    }
  }
}
