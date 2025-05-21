using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using Newtonsoft.Json;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using System.IO;
using hcui_e2e.Helpers.Common;

namespace hcui_e2e.Steps.ProLicenseSteps.DragAndDropSteps
{
  [Binding]
  public class MoveAssemblySteps
  {
    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    private AssembliesHelper _assembliesHelper;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private WebDriverManager _webDriverManager;

    public MoveAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
    }

    [Given(@"the estimator adds an unique folder")]
    public void GivenTheEstimatorAddsAnUniqueFolder()
    {
      _assembliesHelper.AddFolder(_assemblyData[0].folderUniqueName, toastMessageDataList[16], false);
    }

    [Given(@"the estimator creates an assembly")]
    public void GivenTheEstimatorCreatesAnAssembly()
    {
      _assembliesHelper.CreateAssembly(_assemblyData[0].assemblyName, _assemblyData[1].itemName);
    }

    [Given(@"the estimator selects an assembly")]
    public void GivenTheEstimatorSelectsAnAssembly()
    {
      _assembliesHelper.SelectAssembly(0);
    }

    [When(@"the estimator moves an assembly into another folder")]
    public void WhenTheEstimatorMovesAnAssemblyIntoAnotherFolder()
    {
      _assembliesHelper.MoveAssemblyIntoAnotherFolder();
    }

    [Then(@"the assembly is present in the destination folder")]
    public void ThenTheAssemblyIsPresentInTheDestinationFolder()
    {
      _assembliesHelper.SelectFolder(1);
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyName, 0);
    }
  }
}
