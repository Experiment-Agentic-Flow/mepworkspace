using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.navigation.Pages;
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
    public static List<BomLine> _bomLines;
    private static List<BOMCreation> _bomCreationDataAll;
    private BOMDetailPage _bomDetailPage;
    private BOMCreation _bomFieldsAccubidClassic;
    private BOMListPage _bomListPage;
    private NavigationPanelPage _navigationPanelPage;
    private ProjectDetailsPage _projectDetailPage;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private Toast _toast;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public BomHelper(BOMListPage bOMListPage, BOMDetailPage bOMDetailPage, ProjectDetailsPage projectDetailPage, ScenarioContext scenarioContext,
            Spinners spinner, ProjectsPage projectsPage, NavigationPanelPage navigationPanelPage, WaitHelper waitHelper,
            WebDriverManager webDriverManager, Toast toast)
    {
      _bomCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
      _bomFieldsAccubidClassic = _bomCreationDataAll[0];
      _bomDetailPage = bOMDetailPage;
      _bomListPage = bOMListPage;
      _navigationPanelPage = navigationPanelPage;
      _projectDetailPage = projectDetailPage;
      _projectsPage = projectsPage;
      _scenarioContext = scenarioContext;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
      _toast = toast;
    }

    public void ClickMyBOMsLink()
    {
      _navigationPanelPage.ClickMyBOMsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CreateBOM(BOMCreation bOMFields, bool assignToProject = false, bool secondBom = false)
    {
      _projectDetailPage.ClickCreateNewBOMButton();
      _bomListPage.WaitUntilCreateBOMPopUpVisible();
      if (secondBom) _bomListPage.EnterBOMName(_scenarioContext.ScenarioInfo.Title + "2");
      else _bomListPage.EnterBOMName(_scenarioContext.ScenarioInfo.Title);

      if (assignToProject) _bomListPage.EnterAssignToProject(_scenarioContext.ScenarioInfo.Title);
      _bomListPage.EnterBOMFormat(bOMFields.Format);
      if (bOMFields.Format == "Accubid Classic") _bomListPage.EnterCostCode(bOMFields.CostCode);
      _bomListPage.EnterBOMDescription(bOMFields.Description);
      _bomListPage.UploadFile(bOMFields.Folder, bOMFields.FileName);
      _bomListPage.ClickCreateBOMButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible(Times.TWO_MINUTES);
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      WaitForToast();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void DeleteBomByDeleteAllBomItems()
    {
      // BOM SelectAll checkbox should be enabled
      _bomDetailPage.ClickBOMDeleteItemButton();
      _bomDetailPage.ClickYesDeleteButton();
      WaitForToast();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void DeleteBomFromBomList()
    {
      _bomListPage.ClickCheckbox(1);
      _bomListPage.ClickBOMDeleteButton();
      _bomListPage.ClickConfirmBomDeleteButton();
      _toast.WaitForToastSuccessToBeInvisible();
      WaitForToast();
    }

    public void DeleteBOMFromProject(string bomName)
    {
      _projectsPage.ClickProjectsLink();
      _projectsPage.DoubleClickOnProjectName(bomName);
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      _projectDetailPage.ClickShowAllBomsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bomListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _webDriverManager.WebDriver.Navigate().Refresh();
      DeleteBomFromBomList();
    }

    public void DeleteBOMFromProjectDeleteAllBomItems()
    {
      _projectDetailPage.ClickBomName();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bomDetailPage.WaitUntilCheckBoxClickable();
      _bomDetailPage.ClickCheckbox(0);
      DeleteBomByDeleteAllBomItems();
    }

    public void DeleteFirstItemFromBOM()
    {
      // de-selects the first checkbox(Select All), which is already selected from previous steps
      _bomDetailPage.ClickCheckbox(0);
      _bomDetailPage.ClickCheckbox(1);
      _bomDetailPage.ClickBOMDeleteItemButton();
      _bomDetailPage.ClickYesDeleteButton();
      WaitForToast();
      _bomDetailPage.ClickCheckbox(0);
      _bomDetailPage.WaitUntilCheckboxChecked();
    }

    public void InitiatePricing()
    {
      _bomDetailPage.WaitUntilBOMGroupingVisible();
      _bomDetailPage.WaitUntilCheckBoxVisible();
      _bomDetailPage.ClickCheckbox();
      _bomDetailPage.WaitUntilButtonDisabledInvisible();
      _bomDetailPage.ClickGetPricesButton();
    }

    public void SelectAllItemsInBOM()
    {
      _bomDetailPage.WaitUntilCheckBoxClickable();
      _bomDetailPage.ClickCheckbox();
      _bomDetailPage.WaitUntilBOmDeleteItemButtonClickable();
    }

    public string ValidateProjectHasNoBom()
    {
      _bomListPage.ClickProjectNameBreadCrumb();
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      return _projectDetailPage.ReturnTotalBomsCount();
    }

    private void WaitForToast()
    {
      _toast.WaitForToastSuccessToBeVisible();
      _toast.WaitForToastSuccessToBeInvisible();
    }
  }
}
