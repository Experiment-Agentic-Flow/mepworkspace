using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssembliesHelper _assembliesHelper;
    AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));
    public string assemblyName = "AssemblyNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");

    public CreateAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assemblyBuilderHelper.AddAssemblyName(assemblyName);
    }

    [When(@"the estimator clicks on save button")]
    public void WhenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [When(@"the estimator clicks on close button")]
    public void WhenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assembliesHelper.AssemblyIsPresent(assemblyName);
      _assembliesHelper.DeleteFolder();
    }
  }
}
