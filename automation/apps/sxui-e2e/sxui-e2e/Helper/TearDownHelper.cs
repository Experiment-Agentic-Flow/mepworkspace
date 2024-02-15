using MEP.automation.project.Helper;

namespace sxui_e2e.Helper;

public class TearDownHelper
{
  private BomHelper _bomHelper;
  private ProjectHelper _projectHelper;

  public TearDownHelper(ProjectHelper projectHelper, BomHelper bomHelper)
  {
    _projectHelper = projectHelper;
    _bomHelper = bomHelper;
  }

  public void DeleteBomDeleteAllProjects()
  {
    _bomHelper.DeleteBOMByDeleteAllBOMItems();
    _projectHelper.DeleteAllProjects();
  }
}
