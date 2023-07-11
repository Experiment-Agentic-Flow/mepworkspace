using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public class MoveAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesData = AssembliesData.LoadFromJsonFile(@"../../../TestData/Assemblies/AssembliesData.json");

    public MoveAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
    }

    [Given(@"the estimator adds an unique folder")]
    public void GivenTheEstimatorAddsAnUniqueFolder()
    {
      _assembliesHelper.AddFolder(_assembliesData.folderUniqueName);
    }

    [Given(@"the estimator creates an assembly")]
    public void GivenTheEstimatorCreatesAnAssembly()
    {
      _assembliesHelper.CreateAssembly(_assembliesData.assemblyName, _assembliesData.itemName);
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
      _assertHelper.AssertHelper_AssembliesGrid(_assembliesData.assemblyName);
      _assembliesHelper.DeleteAllFolders();
    }
  }
}
