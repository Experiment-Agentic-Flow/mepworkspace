//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e.Steps.Assemblies
//{
//  [Binding]
//  public class DuplicateAssemblySteps
//  {
//    private WebDriverManager _webDriverManager;
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);

//    public DuplicateAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//    }

//    [When(@"the estimator clicks on duplicate assembly")]
//    public void WhenTheEstimatorClicksOnDuplicateAssembly()
//    {
//      _assembliesHelper.DuplicateAssembly();
//    }

//    [Then(@"the assembly is duplicated")]
//    public void ThenTheAssemblyIsDuplicated()
//    {
//      _assertHelper.NumberOfAssemblies(_assemblyLibraryData.noOfAssemblies);
//    }
//  }
//}
