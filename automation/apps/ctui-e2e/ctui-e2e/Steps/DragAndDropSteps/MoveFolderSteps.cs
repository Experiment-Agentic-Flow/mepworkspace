using MEP.automation.assemblyLibrary.Helpers;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public class MoveFolderSteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesData;

    public MoveFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssembliesData assembliesData)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _assembliesData = assembliesData;
    }

    [When(@"the estimator moves a folder into another folder")]
    public void WhenTheEstimatorMovesAFolderIntoAnotherFolder()
    {
      _assembliesHelper.MoveFolderIntoAnotherFolder();
    }

    [Then(@"the folder is present as a subfolder in the parent folder")]
    public void ThenTheFolderIsPresentAsASubfolderInTheParentFolder()
    {
      _assertHelper.AssertHelper_MovedFolderPresent(_assembliesData.folderUniqueName, 1);
    }
  }
}
