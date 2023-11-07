using MEP.automation.assemblyLibrary.Helpers;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e
{
  [Binding]
  public class EditFolderSteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesData = AssembliesData.LoadFromJsonFile(@"../../../TestData/Assemblies/AssembliesData.json");

    public EditFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
    }

    [Given(@"the estimator adds a folder")]
    public void GivenTheEstimatorAddsAFolder()
    {
      _assembliesHelper.AddFolder(_assembliesData.folderName);
    }

    [Given(@"the estimator selects a folder")]
    public void GivenTheEstimatorSelectsAFolder()
    {
      _assembliesHelper.SelectFolder(0);
    }

    [When(@"the estimator edits folder name")]
    public void WhenTheEstimatorEditsFolderName()
    {
      _assembliesHelper.EditFolder(_assembliesData.folderNameEdited);
    }

    [When(@"the estimator cancel editing folder name")]
    public void WhenTheEstimatorCancelEditingFolderName()
    {
      _assembliesHelper.CancelEditingFolder(_assembliesData.folderNameEdited);
    }

    [Then(@"the edited folder is present in the folders structure")]
    public void ThenTheEditedFolderIsPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderPresent(_assembliesData.folderNameEdited, 0);
    }

    [Then(@"the edited folder is not present in the folders structure")]
    public void ThenTheEditedFolderIsNotPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderNotPresent(_assembliesData.folderNameEdited, 0);
    }
  }
}
