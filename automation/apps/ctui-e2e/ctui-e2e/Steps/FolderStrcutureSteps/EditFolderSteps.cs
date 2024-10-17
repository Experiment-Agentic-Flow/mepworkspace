//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using MEP.automation.core.Helpers;
//using TechTalk.SpecFlow;

//namespace ctui_e2e
//{
//  [Binding]
//  public class EditFolderSteps
//  {
//    private WebDriverManager _webDriverManager;
//    private AssembliesHelper _assembliesHelper;
//    private AssertHelper _assertHelper;
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
//    private WaitHelper _waitHelper;

//    public EditFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//      _waitHelper = new WaitHelper(_webDriverManager);
//    }

//    [Given(@"the estimator adds a folder")]
//    public void GivenTheEstimatorAddsAFolder()
//    {
//      _assembliesHelper.AddFolder(_assemblyLibraryData.folderName);
//    }

//    [Given(@"the estimator selects a folder")]
//    public void GivenTheEstimatorSelectsAFolder()
//    {
//      _waitHelper.PowerNap("large");
//      _webDriverManager.WebDriver.Navigate().Refresh();
//      _assembliesHelper.SelectFolder(0);
//    }

//    [When(@"the estimator edits folder name")]
//    public void WhenTheEstimatorEditsFolderName()
//    {
//      _assembliesHelper.EditFolder(_assemblyLibraryData.folderNameEdited);
//    }

//    [When(@"the estimator cancel editing folder name")]
//    public void WhenTheEstimatorCancelEditingFolderName()
//    {
//      _assembliesHelper.CancelEditingFolder(_assemblyLibraryData.folderNameEdited);
//    }

//    [Then(@"the edited folder is present in the folders structure")]
//    public void ThenTheEditedFolderIsPresentInTheFoldersStructure()
//    {
//      _assertHelper.FolderNamePresent(_assemblyLibraryData.folderNameEdited, 0);
//    }

//    [Then(@"the edited folder is not present in the folders structure")]
//    public void ThenTheEditedFolderIsNotPresentInTheFoldersStructure()
//    {
//      _assertHelper.FolderNameNotPresent(_assemblyLibraryData.folderNameEdited, 0);
//    }
//  }
//}
