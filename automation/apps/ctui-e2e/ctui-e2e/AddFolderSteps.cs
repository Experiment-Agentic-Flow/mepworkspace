using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;
using System;
using TechTalk.SpecFlow;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.Helpers.Assemblies;

namespace ctui_e2e
{
    [Binding]
    public class AddFolderSteps
    {
        private WebDriverManager _webDriverManager;
      //  private AssembliesPage _assembliesPage;
        private AssembliesHelper _assembliesHelper;
        string folderName="new";
    public AddFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      //_assembliesPage = assembliesPage;
    }
    [When(@"the estimator adds a folder")]
        public void WhenTheEstimatorAddsAFolder()
        {
           _assembliesHelper.AddFolder(folderName);
        }

        [Then(@"the folder is present in the folders structure")]
        public void ThenTheFolderIsPresentInTheFoldersStructure()
        {
            throw new PendingStepException();
        }

        [When(@"the estimator cancel adding a folder")]
        public void WhenTheEstimatorCancelAddingAFolder()
        {
            _assembliesHelper.CancelAddFolder(folderName);
        }

        [Then(@"the folder is not present in the folders structure")]
        public void ThenTheFolderIsNotPresentInTheFoldersStructure()
        {
            throw new PendingStepException();
        }
    }
}
