using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;
using Xunit;

namespace ctui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper
  {
    private WebDriverManager _webDriverManager;
    private AssembliesPage _assembliesPage;

    public AssembliesHelper(WebDriverManager webDriverManager, AssembliesPage assembliesPage)
    {
      _webDriverManager = webDriverManager;
      _assembliesPage = new AssembliesPage (webDriverManager);
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }
    public void AddFolder(string folderName)
    {
      _assembliesPage.WaitUntilAddFolderButtonExists();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCreateFolder();
      _assembliesPage.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CancelAddFolder(string folderName)
    {
      _assembliesPage.WaitUntilAddFolderButtonExists();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCancelCreateFolder();
    }
    public void FolderIsPresent (string folderName, int indexOfTheFolder)
    {
      _assembliesPage.WaitForDialogFolderToBeInvisible();
      Assert.Equal(folderName, _assembliesPage.ReturnTextForFolderName(indexOfTheFolder));
    }
    public void FolderIsNotPresent(string folderName, int indexOfTheFolder)
    {
      _assembliesPage.WaitForDialogFolderToBeInvisible();
      Assert.NotEqual(folderName, _assembliesPage.ReturnTextForFolderName(indexOfTheFolder));
    }
  }
}
