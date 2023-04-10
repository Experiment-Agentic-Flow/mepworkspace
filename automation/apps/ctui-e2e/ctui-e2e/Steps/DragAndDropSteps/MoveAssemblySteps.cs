using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public  class MoveAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    public string folderUniqueName = "FolderNameBDDUnique" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string assemblyName = "AssemblyNameBDDMoved" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));
    public MoveAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
    }
    [Given(@"the estimator adds an unique folder name")]
    public void GivenTheEstimatorAddsAnUniqueFolderName()
    {
      _assembliesHelper.AddFolder(folderUniqueName);
    }

    [Given(@"the estimator creates an assembly")]
    public void GivenTheEstimatorCreatesAnAssembly()
    {
      _assembliesHelper.CreateAssembly(assemblyName, _assemblyBuilderData.itemName);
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
      _assembliesHelper.AssemblyIsPresent(assemblyName);
      _assembliesHelper.DeleteAllFolders();
    }

  }
}
