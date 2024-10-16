//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e
//{
//  [Binding]
//  public class AddFolderSteps
//  {
//    private WebDriverManager _webDriverManager;
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);

//    public AddFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//    }

//    [When(@"the estimator adds a folder")]
//    public void WhenTheEstimatorAddsAFolder()
//    {
//      _assembliesHelper.AddFolder(_assemblyLibraryData.folderName);
//    }

//    [When(@"the estimator adds a subfolder")]
//    public void WhenTheEstimatorAddsASubFolder()
//    {
//      _assembliesHelper.AddSubFolder(_assemblyLibraryData.folderName);
//    }

//    [Then(@"the folder is present in the folders structure")]
//    public void ThenTheFolderIsPresentInTheFoldersStructure()
//    {
//      _assertHelper.FolderNamePresent(_assemblyLibraryData.folderName, 0);
//    }

//    [When(@"the estimator cancel adding a folder")]
//    public void WhenTheEstimatorCancelAddingAFolder()
//    {
//      _assembliesHelper.CancelAddFolder(_assemblyLibraryData.folderName);
//    }

//    [Then(@"the folder is not present in the folders structure")]
//    public void ThenTheFolderIsNotPresentInTheFoldersStructure()
//    {
//      _assertHelper.NoDataMessagePresent(_assemblyLibraryData.noData);
//    }

//    [When(@"the estimator adds a top folder")]
//    public void WhenTheEstimatorAddsATopFolder()
//    {
//      _assembliesHelper.AddTopFolder(_assemblyLibraryData.folderNameTop);
//    }

//    [Then(@"the top folder is present in the folders structure")]
//    public void ThenTheTopFolderIsPresentInTheFoldersStructure()
//    {
//      _assertHelper.FolderNamePresent(_assemblyLibraryData.folderNameTop, 1);
//    }

//    [Then(@"the subfolder is present in the structure")]
//    public void ThenTheSubfolderIsPresentInTheStructure()
//    {
//      _assertHelper.MovedFolderPresent(_assemblyLibraryData.folderName, 1);
//    }

//    [When(@"the estimator adds a folder not unique")]
//    public void WhenTheEstimatorAddsAFolderNotUnique()
//    {
//      _assembliesHelper.AddFolder(_assemblyLibraryData.folderNameNotUnique);
//    }

//    [Given(@"the estimator adds a folder not unique")]
//    public void GivenTheEstimatorAddsAFolderNotUnique()
//    {
//      _assembliesHelper.AddFolder(_assemblyLibraryData.folderNameNotUnique);
//    }

//    [Then(@"the folder is not added")]
//    public void ThenTheFolderIsNotAdded()
//    {
//      _assertHelper.WarningTextForAssemblyUniqueNamePresent(_assemblyLibraryData.warningUniqueFolderName);
//    }
//  }
//}
