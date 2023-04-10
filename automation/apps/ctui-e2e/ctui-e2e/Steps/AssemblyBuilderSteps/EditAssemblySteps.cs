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
  public class EditAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssembliesHelper _assembliesHelper;
    AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));
    public string assemblyName = "AssemblyNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string assemblyNameEdited = "AssemblyNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");

    public EditAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
    }

    [Given(@"the estimator clicks on save button")]
    public void GivenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [Given(@"the estimator clicks on close button")]
    public void GivenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [Given(@"the estimator opens the assembly")]
    public void GivenTheEstimatorOpensTheAssembly()
    {
      _assembliesHelper.OpenAssembly();
    }

    [When(@"the estimator changes the quantity of the existing item")]
    public void WhenTheEstimatorChangesTheQuantityOfTheExistingItem()
    {
      _assemblyBuilderHelper.ChangeQuantity(_assemblyBuilderData.newQuantity);
    }

    [When(@"the estimator changes the name of the assembly")]
    public void WhenTheEstimatorChangesTheNameOfTheAssembly()
    {
      _assemblyBuilderHelper.EditAssemblyName(assemblyNameEdited);
    }

    [When(@"the estimator adds an item")]
    public void WhenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [When(@"the estimator deletes the item")]
    public void WhenTheEstimatorDeletesTheItem()
    {
      _assemblyBuilderHelper.DeleteItem();
    }

    [Then(@"the assembly is saved successfully with the new name")]
    public void ThenTheAssemblyIsSavedSuccessfullyWithTheNewName()
    {
      _assembliesHelper.AssemblyIsPresent(assemblyNameEdited);
      _assembliesHelper.DeleteFolder();
    }
  }
}
