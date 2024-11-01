//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e.Steps.DragAndDropSteps
//{
//  [Binding]
//  public class MoveAssemblySteps
//  {
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
//    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private WebDriverManager _webDriverManager;

//    public MoveAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//    }

//    [Given(@"the estimator adds an unique folder")]
//    public void GivenTheEstimatorAddsAnUniqueFolder()
//    {
//      _assembliesHelper.AddFolder(_assemblyLibraryData.folderUniqueName);
//    }

//    [Given(@"the estimator creates an assembly")]
//    public void GivenTheEstimatorCreatesAnAssembly()
//    {
//      _assembliesHelper.CreateAssembly(_assemblyLibraryData.assemblyName, _assemblyBuilderData.itemName);
//    }

//    [Given(@"the estimator selects an assembly")]
//    public void GivenTheEstimatorSelectsAnAssembly()
//    {
//      _assembliesHelper.SelectAssembly(0);
//    }

//    [When(@"the estimator moves an assembly into another folder")]
//    public void WhenTheEstimatorMovesAnAssemblyIntoAnotherFolder()
//    {
//      _assembliesHelper.MoveAssemblyIntoAnotherFolder();
//    }

//    [Then(@"the assembly is present in the destination folder")]
//    public void ThenTheAssemblyIsPresentInTheDestinationFolder()
//    {
//      _assembliesHelper.SelectFolder(1);
//      _assertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyName);
//    }
//  }
//}
