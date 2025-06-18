using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Pages.Assemblies;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Newtonsoft.Json;
using hcui_e2e.Helpers.Common;

namespace hcui_e2e.Steps.ProLicenseSteps.FolderStrcutureSteps
{
  [Binding]
  public class EditFolderSteps
  {    
    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private AssembliesPage _assembliesPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public EditFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper, AssembliesPage assembliesPage)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
      _assembliesPage = assembliesPage;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [Given(@"the estimator adds a folder")]
    public void GivenTheEstimatorAddsAFolder()
    {
      _assembliesHelper.AddFolder(_assemblyData[0].folderName, toastMessageDataList[16]);
    }

    [Given(@"the estimator selects a folder")]
    public void GivenTheEstimatorSelectsAFolder()
    {
      _assembliesPage.WaitForNoSelectedListCardToBeVisible();
      _assembliesHelper.SelectFolder(0);
    }

    [When(@"the estimator edits folder name")]
    public void WhenTheEstimatorEditsFolderName()
    {
      _assembliesHelper.EditFolder(_assemblyData[0].folderNameEdited);
    }

    [When(@"the estimator cancel editing folder name")]
    public void WhenTheEstimatorCancelEditingFolderName()
    {
      _assembliesHelper.CancelEditingFolder(_assemblyData[0].folderNameEdited);
    }

    [Then(@"the edited folder is present in the folders structure")]
    public void ThenTheEditedFolderIsPresentInTheFoldersStructure()
    {
      _assemblyAssertHelper.FolderNamePresent(_assemblyData[0].folderNameEdited, 0);
    }

    [Then(@"the edited folder is not present in the folders structure")]
    public void ThenTheEditedFolderIsNotPresentInTheFoldersStructure()
    {
      _assemblyAssertHelper.FolderNameNotPresent(_assemblyData[0].folderNameEdited, 0);
    }
  }
}
