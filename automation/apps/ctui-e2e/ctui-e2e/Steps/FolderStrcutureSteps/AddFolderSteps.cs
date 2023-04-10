using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using Newtonsoft.Json;
using System;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e
{
  [Binding]
    public class AddFolderSteps
    {
      private WebDriverManager _webDriverManager;
      private AssembliesHelper _assembliesHelper;
      public string folderName = "FolderNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
      AssembliesData _assembliesData = JsonConvert.DeserializeObject<AssembliesData>(File.ReadAllText(@"../../../TestData/Assemblies/AssembliesData.json"));
    
    public AddFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage)
      {
        _webDriverManager = webDriverManager;
        _assembliesHelper = assembliesHelper;
      }
      [When(@"the estimator adds a folder")]
      public void WhenTheEstimatorAddsAFolder()
      {
        _assembliesHelper.AddFolder(folderName);
      }

      [Then(@"the folder is present in the folders structure")]
      public void ThenTheFolderIsPresentInTheFoldersStructure()
      {
        _assembliesHelper.FolderIsPresent(folderName,0);
        _assembliesHelper.SelectFolder(0);
        _assembliesHelper.DeleteFolder();
      }

      [When(@"the estimator cancel adding a folder")]
      public void WhenTheEstimatorCancelAddingAFolder()
      {
        _assembliesHelper.CancelAddFolder(folderName);
      }

      [Then(@"the folder is not present in the folders structure")]
      public void ThenTheFolderIsNotPresentInTheFoldersStructure()
      {
        _assembliesHelper.NoDataInFolderStructure(_assembliesData.noData);
      }
    }
}
