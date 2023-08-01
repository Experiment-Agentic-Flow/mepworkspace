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

    public void CreateBOM(OrderFieldsData orderFields)
    {
      _projectDetailPage.ClickBOMCard();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var projectName = _bOMListPage.ReturnProjectName();
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(orderFields.BOMName);
      _bOMListPage.ClickAssignToProjectDropDown();
      _bOMListPage.EnterAssignToProjectText(projectName);
      _bOMListPage.ClickAssignToProjectValue();
      _bOMListPage.ClickBOMFormatDropDown();
      _bOMListPage.ClickBOMFormatValue();
      // ****** cost code commented out until code is added for Accubid Classic files (these use cost code)  ********
      //_bOMListPage.ClickCostCodeDropDown();
      //_bOMListPage.ClickCostCodeValue();
      _bOMListPage.EnterBOMDescription(orderFields.BOMDescription);
      _bOMListPage.UploadFile(orderFields.Folder, orderFields.FileName);
    }
  }
}
