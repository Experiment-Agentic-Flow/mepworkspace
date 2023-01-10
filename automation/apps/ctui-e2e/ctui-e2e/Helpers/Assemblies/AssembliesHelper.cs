using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;

namespace ctui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper
  {
    private WebDriverManager _webDriverManager;
    private AssembliesPage _assembliesPage;
    private AssembliesHelper _assembliesHelper;

    public AssembliesHelper(WebDriverManager webDriverManager, AssembliesPage assembliesPage, AssembliesHelper assembliesHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesPage = new AssembliesPage (webDriverManager);
      _assembliesHelper = assembliesHelper;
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
    }

    public void CancelAddFolder(string folderName)
    {
      _assembliesPage.WaitUntilAddFolderButtonExists();
      _assembliesPage.ClickAddButton();
      _assembliesPage.InsertNameFolder(folderName);
      _assembliesPage.ClickCancelCreateFolder();
    }
  }
}
