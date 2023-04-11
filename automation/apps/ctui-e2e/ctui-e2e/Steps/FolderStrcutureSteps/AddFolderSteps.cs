using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e
{
  [Binding]
    public class AddFolderSteps
    {
      private WebDriverManager _webDriverManager;
      private AssembliesHelper _assembliesHelper;
      private AssembliesData _assembliesDataNames;
      AssembliesData _assembliesData = JsonConvert.DeserializeObject<AssembliesData>(File.ReadAllText(@"../../../TestData/Assemblies/AssembliesData.json"));
    
    public AddFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, AssembliesData assembliesDataNames)
      {
        _webDriverManager = webDriverManager;
        _assembliesHelper = assembliesHelper;
        _assembliesDataNames = assembliesDataNames;
      }
      [When(@"the estimator adds a folder")]
      public void WhenTheEstimatorAddsAFolder()
      {
        _assembliesHelper.DeleteAllFolders();
        _assembliesHelper.AddFolder(_assembliesDataNames.folderName);
      }

      [Then(@"the folder is present in the folders structure")]
      public void ThenTheFolderIsPresentInTheFoldersStructure()
      {
        _assembliesHelper.FolderIsPresent(_assembliesDataNames.folderName, 0);
        _assembliesHelper.SelectFolder(0);
        _assembliesHelper.DeleteAllFolders();
      }

      [When(@"the estimator cancel adding a folder")]
      public void WhenTheEstimatorCancelAddingAFolder()
      {
        _assembliesHelper.CancelAddFolder(_assembliesDataNames.folderName);
      }

      [Then(@"the folder is not present in the folders structure")]
      public void ThenTheFolderIsNotPresentInTheFoldersStructure()
      {
        _assembliesHelper.NoDataInFolderStructure(_assembliesData.noData);
        _assembliesHelper.DeleteAllFolders();
    }
    }
}
