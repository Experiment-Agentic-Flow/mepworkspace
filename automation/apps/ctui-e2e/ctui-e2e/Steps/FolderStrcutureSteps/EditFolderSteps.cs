using ctui_e2e.Helpers.Assemblies;
using MEP.automation.core;
using System;
using TechTalk.SpecFlow;

namespace ctui_e2e
{
  [Binding]
    public class EditFolderSteps
    {
      private WebDriverManager _webDriverManager;
      private AssembliesHelper _assembliesHelper;
      public string folderName = "FolderNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
      public string folderNameEdited = "FolderNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
      public EditFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper)
      {
        _webDriverManager = webDriverManager;
        _assembliesHelper = assembliesHelper;
      }
      [Given(@"the estimator adds a folder")]
      public void GivenTheEstimatorAddsAFolder()
      {
        _assembliesHelper.AddFolder(folderName);
      }

      [Given(@"the estimator selects a folder")]
      public void GivenTheEstimatorSelectsAFolder()
      {
          _assembliesHelper.SelectFolder(0);
      }

      [When(@"the estimator edits folder name")]
      public void WhenTheEstimatorEditsFolderName()
      {
        _assembliesHelper.EditFolder(folderNameEdited);
      }

      [When(@"the estimator cancel editing folder name")]
      public void WhenTheEstimatorCancelEditingFolderName()
      {
        _assembliesHelper.CancelEditingFolder(folderNameEdited);
      }

      [Then(@"the edited folder is present in the folders structure")]
      public void ThenTheEditedFolderIsPresentInTheFoldersStructure()
      {
        _assembliesHelper.FolderIsPresent(folderNameEdited, 0);
        _assembliesHelper.SelectFolder(0);
        _assembliesHelper.DeleteFolder();
      }
      [Then(@"the edited folder is not present in the folders structure")]
      public void ThenTheEditedFolderIsNotPresentInTheFoldersStructure()
      {
        _assembliesHelper.FolderIsNotPresent(folderNameEdited, 0);
      _assembliesHelper.SelectFolder(0);
      _assembliesHelper.DeleteFolder();
    }
  }
}
