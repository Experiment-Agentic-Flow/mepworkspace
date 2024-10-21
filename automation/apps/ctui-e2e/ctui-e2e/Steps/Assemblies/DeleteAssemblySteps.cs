//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e.Steps.Assemblies
//{
//  [Binding]
//  public class DeleteAssemblySteps
//  {
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private WebDriverManager _webDriverManager;

//    public DeleteAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//    }

//    [When(@"the estimator cancel deleting assembly")]
//    public void WhenTheEstimatorCancelDeletingAssembly()
//    {
//      _assembliesHelper.CancelDeletingAssembly();
//    }

//    [When(@"the estimator clicks on delete button")]
//    public void WhenTheEstimatorClicksOnDeleteButton()
//    {
//      _assembliesHelper.DeleteAssembly();
//    }

//    [Then(@"the assembly is deleted")]
//    public void ThenTheAssemblyIsDeleted()
//    {
//      _assertHelper.NoAssemblyMessagePresent(_assemblyLibraryData.noAssemblyMessage);
//    }

//    [Then(@"the assembly is not deleted")]
//    public void ThenTheAssemblyIsNotDeleted()
//    {
//      _assertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyName);
//    }
//  }
//}
