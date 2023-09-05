using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;

namespace sxui_e2e.Helper
{
  public class BOMHelper
  {
    public BOMFieldsData _bOMFieldsData;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private ProjectDetailPage _projectDetailPage;
    private Spinners _spinner;

    public BOMHelper(BOMListPage bOMListPage, BOMDetailPage bOMDetailPage, ProjectDetailPage projectDetailPage, Spinners spinner)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _projectDetailPage = projectDetailPage;
      _spinner = spinner;
      _bOMFieldsData = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"))[0];
    }

    public void CreateBOM(BOMFieldsData bOMFields)
    {
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectDetailPage.WaitUntilBOMCountIsVisible();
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

    public void CreateBOMAndInitiatePricing()
    {
      CreateBOM(_bOMFieldsData);
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilButtonDisabledInvisible();
      _bOMDetailPage.ClickGetPricesButton();
    }
  }
}
