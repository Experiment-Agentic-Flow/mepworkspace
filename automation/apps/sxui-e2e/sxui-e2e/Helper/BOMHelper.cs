using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper
{
  public class BOMHelper
  {
    public BOMCreation _bOMCreation;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private ProjectDetailPage _projectDetailPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;

    public BOMHelper(BOMListPage bOMListPage, BOMDetailPage bOMDetailPage, ProjectDetailPage projectDetailPage, ScenarioContext scenarioContext, Spinners spinner)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _projectDetailPage = projectDetailPage;
      _spinner = spinner;
      _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMCreation.json"))[0];
      _scenarioContext = scenarioContext;
    }

    public void CreateBOM(BOMCreation bOMFields)
    {
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _projectDetailPage.WaitUntilBOMCountIsVisible();
      _projectDetailPage.ClickBOMCard();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var projectName = _bOMListPage.ReturnProjectName();
      _bOMListPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(_scenarioContext.ScenarioInfo.Title);
      _bOMListPage.EnterAssignToProject(projectName);
      _bOMListPage.EnterBOMFormat(bOMFields.Format);
      if (bOMFields.Format == "Accubid Classic") _bOMListPage.EnterCostCode(bOMFields.CostCode);
      _bOMListPage.EnterBOMDescription(bOMFields.Description);
      _bOMListPage.UploadFile(bOMFields.Folder, bOMFields.FileName);
      _bOMListPage.ClickCreateBOMButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible(120000);
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CreateBOMAndInitiatePricing()
    {
      CreateBOM(_bOMCreation);
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilButtonDisabledInvisible();
      _bOMDetailPage.ClickGetPricesButton();
    }
  }
}
