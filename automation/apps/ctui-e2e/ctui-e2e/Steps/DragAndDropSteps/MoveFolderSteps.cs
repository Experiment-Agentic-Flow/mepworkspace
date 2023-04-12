using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public  class MoveFolderSteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private AssembliesData _assembliesDataNames;
    public MoveFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, AssembliesData assembliesDataNames)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
      _assembliesDataNames = assembliesDataNames;
    }

    [When(@"the estimator moves a folder into another folder")]
    public void WhenTheEstimatorMovesAFolderIntoAnotherFolder()
    {
      _assembliesHelper.MoveFolderIntoAnotherFolder();
    }

    [Then(@"the folder is present as a subfolder in the parent folder")]
    public void ThenTheFolderIsPresentAsASubfolderInTheParentFolder()
    {
      _assembliesHelper.FolderIsPresent(_assembliesDataNames.folderUniqueName, 1);
      _assembliesHelper.CollapseFolder();
      _assembliesHelper.DeleteAllFolders();
    }

  }
}
