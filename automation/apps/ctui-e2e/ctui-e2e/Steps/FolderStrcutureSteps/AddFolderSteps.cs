using MEP.automation.assemblyLibrary.Helpers;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e
{
  [Binding]
  public class AddFolderSteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesData = AssembliesData.LoadFromJsonFile(@"../../../TestData/Assemblies/AssembliesData.json");

    public AddFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
    }

    [When(@"the estimator adds a folder")]
    public void WhenTheEstimatorAddsAFolder()
    {
      _assembliesHelper.AddFolder(_assembliesData.folderName);
    }

    [When(@"the estimator adds a subfolder")]
    public void WhenTheEstimatorAddsASubFolder()
    {
      _assembliesHelper.AddSubFolder(_assembliesData.folderName);
    }

    [Then(@"the folder is present in the folders structure")]
    public void ThenTheFolderIsPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderPresent(_assembliesData.folderName, 0);
    }

    [When(@"the estimator cancel adding a folder")]
    public void WhenTheEstimatorCancelAddingAFolder()
    {
      _assembliesHelper.CancelAddFolder(_assembliesData.folderName);
    }

    [Then(@"the folder is not present in the folders structure")]
    public void ThenTheFolderIsNotPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_NoDataPresent(_assembliesData.noData);
    }

    [When(@"the estimator adds a top folder")]
    public void WhenTheEstimatorAddsATopFolder()
    {
      _assembliesHelper.AddTopFolder(_assembliesData.folderNameTop);
    }

    [Then(@"the top folder is present in the folders structure")]
    public void ThenTheTopFolderIsPresentInTheFoldersStructure()
    {
      _assertHelper.AssertHelper_FolderPresent(_assembliesData.folderNameTop, 0);
    }

    [Then(@"the subfolder is present in the structure")]
    public void ThenTheSubfolderIsPresentInTheStructure()
    {
      _assertHelper.AssertHelper_MovedFolderPresent(_assembliesData.folderName, 1);
    }

    [When(@"the estimator adds a folder not unique")]
    public void WhenTheEstimatorAddsAFolderNotUnique()
    {
      _assembliesHelper.AddFolder(_assembliesData.folderNameNotUnique);
    }

    [Given(@"the estimator adds a folder not unique")]
    public void GivenTheEstimatorAddsAFolderNotUnique()
    {
      _assembliesHelper.AddFolder(_assembliesData.folderNameNotUnique);
    }

    [Then(@"the folder is not added")]
    public void ThenTheFolderIsNotAdded()
    {
      _assertHelper.AssertHelper_FolderNotAdded(_assembliesData.warningUniqueFolderName);
    }
  }
}
