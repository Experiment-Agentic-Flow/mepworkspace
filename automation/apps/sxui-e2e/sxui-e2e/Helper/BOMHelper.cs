using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.navigation.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.BOMData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper
{
  public class BomHelper
  {
    private BOMCreation _bOMCreation;
    private BOMDetailPage _bOMDetailPage;
    private BomLine _bomLine;
    private List<BomLine> _bomLines;
    private BOMListPage _bOMListPage;
    private NavigationPanelPage _navigationPanelPage;
    private ProjectDetailsPage _projectDetailPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private Toast _toast;
    private WebDriverManager _webDriverManager;

    public BomHelper(BOMListPage bOMListPage, BOMDetailPage bOMDetailPage, ProjectDetailsPage projectDetailPage, ScenarioContext scenarioContext,
            Spinners spinner, ProjectsPage projectsPage, NavigationPanelPage navigationPanelPage,
            WebDriverManager webDriverManager, ProjectHelper projectHelper, Toast toast, BomLine bomLine)
    {
      _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _navigationPanelPage = navigationPanelPage;
      _projectDetailPage = projectDetailPage;
      _projectsPage = projectsPage;
      _scenarioContext = scenarioContext;
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _projectHelper = projectHelper;
      _toast = toast;
      _bomLine = bomLine;
    }

    public void ClickMyBOMsLink()
    {
      _navigationPanelPage.ClickMyBOMsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CreateBOM(BOMCreation bOMFields, bool assignToProject = false)
    {
      _projectDetailPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(_scenarioContext.ScenarioInfo.Title);
      if (assignToProject) _bOMListPage.EnterAssignToProject(_scenarioContext.ScenarioInfo.Title);
      _bOMListPage.EnterBOMFormat(bOMFields.Format);
      if (bOMFields.Format == "Accubid Classic") _bOMListPage.EnterCostCode(bOMFields.CostCode);
      _bOMListPage.EnterBOMDescription(bOMFields.Description);
      _bOMListPage.UploadFile(bOMFields.Folder, bOMFields.FileName);
      _bOMListPage.ClickCreateBOMButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible(Times.TWO_MINUTES);
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CreateBOMAndInitiatePricing()
    {
      CreateBOM(_bOMCreation);
      _bOMDetailPage.WaitUntilBOMGroupingVisible();
      _bOMDetailPage.WaitUntilCheckBoxVisible();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilButtonDisabledInvisible();
      _bOMDetailPage.ClickGetPricesButton();
    }

    public void DeleteBOMByDeleteAllBOMItems()
    {
      // BOM SelectAll checkbox should be enabled
      _bOMDetailPage.ClickBOMDeleteItemButton();
      _bOMDetailPage.ClickYesDeleteButton();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void DeleteBOMFromProject(string bomName)
    {
      _projectsPage.ClickProjectsLink();
      _projectsPage.DoubleClickOnProjectName(bomName);
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      _projectDetailPage.ClickShowAllBomsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _webDriverManager.WebDriver.Navigate().Refresh();
      _bOMListPage.ClickBOMFirstRow();
      _bOMListPage.ClickBOMDeleteButton();
      _bOMListPage.ClickConfirmBomDeleteButton();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
    }

    public void DeleteFirstItemFromBOM()
    {
      // de-selects the first checkbox(Select All), which is already selected from previous steps
      _bOMDetailPage.ClickCheckbox(0);
      _bOMDetailPage.ClickCheckbox(1);
      _bOMDetailPage.ClickBOMDeleteItemButton();
      _bOMDetailPage.ClickYesDeleteButton();
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
      _bOMDetailPage.ClickCheckbox(0);
      _bOMDetailPage.WaitUntilCheckboxChecked();
    }

    public void SelectAllItemsInBOM()
    {
      _bOMDetailPage.WaitUntilCheckBoxClickable();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilBOmDeleteItemButtonClickable();
    }

    public void SelectItemsOpenCopyBOMItemsModal()
    {
      _bOMDetailPage.WaitUntilManufacturerVisible();

      for (int i = 1; i < 4; i++)
      {
        _bOMDetailPage.ClickCheckbox(i);
        _bomLine.Manufacturer = _bOMDetailPage.ReturnManufacturerName(i);
        _bomLine.CatalogNumber = _bOMDetailPage.ReturnCatalogNumber(i);
        _bomLine.ItemDecscription = _bOMDetailPage.ReturnItemDescription(i);
        _bomLines.Add(_bomLine);
      }

      _bOMDetailPage.ClickKebabMenu();
      _bOMDetailPage.ClickCopyItemsToAnotherBomButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public string ValidateProjectHasNoBom()
    {
      _bOMListPage.ClickProjectNameBreadCrumb();
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      return _projectDetailPage.ReturnTotalBomsCount();
    }
  }
}
