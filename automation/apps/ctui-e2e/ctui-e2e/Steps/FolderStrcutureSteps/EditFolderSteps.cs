using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.TestData.AssembliesData;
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
    private AssembliesData _assembliesDataNames;

    public EditFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssembliesData assembliesDataNames)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _assembliesDataNames = assembliesDataNames;
    }

    [Given(@"the estimator adds a folder")]
    public void GivenTheEstimatorAddsAFolder()
    {
      _assembliesHelper.AddFolder(_assembliesDataNames.folderName);
    }

    [Given(@"the estimator selects a folder")]
    public void GivenTheEstimatorSelectsAFolder()
    {
      _assembliesHelper.SelectFolder(0);
    }

    [When(@"the estimator edits folder name")]
    public void WhenTheEstimatorEditsFolderName()
    {
      _assembliesHelper.EditFolder(_assembliesDataNames.folderNameEdited);
    }

    [When(@"the estimator cancel editing folder name")]
    public void WhenTheEstimatorCancelEditingFolderName()
    {
      _assembliesHelper.CancelEditingFolder(_assembliesDataNames.folderNameEdited);
    }

    [Then(@"the edited folder is present in the folders structure")]
    public void ThenTheEditedFolderIsPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderPresent(_assembliesDataNames.folderNameEdited, 0);
      _assembliesHelper.DeleteAllFolders();
    }

    [Then(@"the edited folder is not present in the folders structure")]
    public void ThenTheEditedFolderIsNotPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderNotPresent(_assembliesDataNames.folderNameEdited, 0);
    }
  }
}
