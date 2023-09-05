using MEP.automation.core.Pages;
using sxui_e2e.Pages;
using sxui_e2e.TestData;

namespace sxui_e2e.Helper
{
  public class BOMHelper
  {
    private BOMListPage _bOMListPage;
    private ProjectDetailPage _projectDetailPage;
    private Spinners _spinner;

    public BOMHelper(BOMListPage bOMListPage, ProjectDetailPage projectDetailPage, Spinners spinner)
    {
      _bOMListPage = bOMListPage;
      _projectDetailPage = projectDetailPage;
      _spinner = spinner;
    }

    public void CreateBOM(BOMFieldsData bOMFields)
    {
      _projectDetailPage.ClickBOMCard();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var projectName = _bOMListPage.ReturnProjectName();
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(bOMFields.Name);
      _bOMListPage.EnterAssignToProject(projectName);
      _bOMListPage.EnterBOMFormat(bOMFields.Format);
      _bOMListPage.EnterCostCode(bOMFields.CostCode);
      _bOMListPage.EnterBOMDescription(bOMFields.Description);
      _bOMListPage.UploadFile(bOMFields.Folder, bOMFields.FileName);
      _bOMListPage.ClickCreateBOMButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible(120000);
    }
  }
}
