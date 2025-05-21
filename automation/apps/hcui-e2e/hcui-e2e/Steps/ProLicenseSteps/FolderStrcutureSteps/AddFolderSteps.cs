using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.TestData.AssemblyLibrary;
using Newtonsoft.Json;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using System.IO;
using hcui_e2e.Helpers.Common;

namespace hcui_e2e.Steps.ProLicenseSteps.FolderStrcutureSteps
{
  [Binding]
  public class AddFolderSteps
  {
    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;

    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public AddFolderSteps(AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper)
    {
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
    }

    [When(@"the estimator adds a folder")]
    public void WhenTheEstimatorAddsAFolder()
    {
      _assembliesHelper.AddFolder(_assemblyData[0].folderName, toastMessageDataList[16]);
    }

    [When(@"the estimator adds a subfolder")]
    public void WhenTheEstimatorAddsASubFolder()
    {
      _assembliesHelper.AddSubFolder(_assemblyData[0].folderName);
    }

    [Then(@"the folder is present in the folders structure")]
    public void ThenTheFolderIsPresentInTheFoldersStructure()
    {
      _assemblyAssertHelper.FolderNamePresent(_assemblyData[0].folderName, 0);
    }

    [When(@"the estimator cancel adding a folder")]
    public void WhenTheEstimatorCancelAddingAFolder()
    {
      _assembliesHelper.CancelAddFolder(_assemblyData[0].folderName);
    }

    [Then(@"the folder is not present in the folders structure")]
    public void ThenTheFolderIsNotPresentInTheFoldersStructure()
    {
      _assemblyAssertHelper.NoDataMessagePresent(_assemblyData[0].noData);
    }

    [When(@"the estimator adds a top folder")]
    public void WhenTheEstimatorAddsATopFolder()
    {
      _assembliesHelper.AddTopFolder(_assemblyData[0].folderNameTop);
    }

    [Then(@"the top folder is present in the folders structure")]
    public void ThenTheTopFolderIsPresentInTheFoldersStructure()
    {
      _assemblyAssertHelper.FolderNamePresent(_assemblyData[0].folderNameTop, 0);
    }

    [Then(@"the subfolder is present in the structure")]
    public void ThenTheSubfolderIsPresentInTheStructure()
    {
      _assemblyAssertHelper.MovedFolderPresent(_assemblyData[0].folderName, 1);
    }

    [When(@"the estimator adds a folder not unique")]
    public void WhenTheEstimatorAddsAFolderNotUnique()
    {
      _assembliesHelper.AddFolder(_assemblyData[0].folderNameNotUnique, toastMessageDataList[16], false);
    }

    [Given(@"the estimator adds a folder not unique")]
    public void GivenTheEstimatorAddsAFolderNotUnique()
    {
      _assembliesHelper.AddFolder(_assemblyData[0].folderNameNotUnique, toastMessageDataList[16], false);
    }

    [Then(@"the folder is not added")]
    public void ThenTheFolderIsNotAdded()
    {
      _assemblyAssertHelper.WarningTextForAssemblyUniqueNamePresent(_assemblyData[0].warningUniqueFolderName);
    }
  }
}
