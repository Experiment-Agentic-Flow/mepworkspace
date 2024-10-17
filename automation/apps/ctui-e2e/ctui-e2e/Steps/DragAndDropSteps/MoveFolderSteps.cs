//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e.Steps.DragAndDropSteps
//{
//  [Binding]
//  public class MoveFolderSteps
//  {
//    private WebDriverManager _webDriverManager;
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private AssemblyLibraryData _assemblyLibraryData;

//    public MoveFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssemblyLibraryData assembliesData)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//      _assemblyLibraryData = assembliesData;
//    }

//    [When(@"the estimator moves a folder into another folder")]
//    public void WhenTheEstimatorMovesAFolderIntoAnotherFolder()
//    {
//      _assembliesHelper.MoveFolderIntoAnotherFolder();
//    }

//    [Then(@"the folder is present as a subfolder in the parent folder")]
//    public void ThenTheFolderIsPresentAsASubfolderInTheParentFolder()
//    {
//      _assertHelper.MovedFolderPresent(_assemblyLibraryData.folderUniqueName, 0);
//    }
//  }
//}
