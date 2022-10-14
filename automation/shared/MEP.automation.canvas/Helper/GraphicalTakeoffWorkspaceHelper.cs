using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffWorkspaceHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;

    public GraphicalTakeoffWorkspaceHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _graphicalTakeoffWorkspacePage = new GraphicalTakeoffWorkspacePage(_webDriverManager);
    }

    public void CreateWorkspaceWithParameters(string name = null, string scale = null)
    {
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCreateWorkspaceModal();
      if (name != null)
      {
        _graphicalTakeoffWorkspacePage.SendKeysCreateWorkspaceNameField(name);
      }
      if (scale != null)
      {
        _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceScaleDropdown();
        _graphicalTakeoffWorkspacePage.ClickSpecificScaleInWorkspaceDropdown(scale);
      }
      _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceSaveButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
    }
  }
}
