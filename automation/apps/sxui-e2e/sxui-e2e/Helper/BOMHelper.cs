using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit.Abstractions;
using MEP.automation.core;

namespace sxui_e2e.Helper
{
  public class BOMHelper
  {
    private BOMCreation _bOMCreation;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private ProjectDetailPage _projectDetailPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private ProjectsPage _projectsPage;
    private WaitHelper _waitHelper;
    private ITestOutputHelper _output;
    private ProjectHelper _projectHelper;
    private WebDriverManager _webDriverManager;
    public BOMHelper(BOMListPage bOMListPage, BOMDetailPage bOMDetailPage, ProjectDetailPage projectDetailPage, ScenarioContext scenarioContext, Spinners spinner,
      ProjectsPage projectsPage, WaitHelper waitHelper, ITestOutputHelper output, ProjectHelper projectHelper,
      WebDriverManager webDriverManager)
    {
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _projectDetailPage = projectDetailPage;
      _spinner = spinner;
      _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
      _scenarioContext = scenarioContext;
      _projectsPage = projectsPage;
      _waitHelper = waitHelper;
      _output = output;
      _projectHelper = projectHelper;
      _webDriverManager = webDriverManager;
    }

    public void CreateBOM(BOMCreation bOMFields)
    {
      _projectDetailPage.ClickCreateNewBOMButton();
      _bOMListPage.WaitUntilCreateBOMPopUpVisible();
      _bOMListPage.EnterBOMName(_scenarioContext.ScenarioInfo.Title);
      _bOMListPage.EnterBOMFormat(bOMFields.Format);
      if (bOMFields.Format == "Accubid Classic") _bOMListPage.EnterCostCode(bOMFields.CostCode);
      _bOMListPage.EnterBOMDescription(bOMFields.Description);
      _bOMListPage.UploadFile(bOMFields.Folder, bOMFields.FileName);
      _bOMListPage.ClickCreateBOMButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible(Times.TWO_MINUTES);
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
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

    public string DeleteBOMFromProject(string bomName)
    {
      _projectsPage.ClickProjectsLink();
      _projectsPage.DoubleClickOnProjectName(bomName);
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      _projectDetailPage.ClickShowAllBomsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _webDriverManager.WebDriver.Navigate().Refresh();
      _bOMListPage.SelectBOMFirstRow();
      _bOMListPage.ClickBOMDeleteButton();
      _bOMListPage.ClickConfirmBomDeleteButton();
      _bOMListPage.WaitUntilToastPopupIsVisible();
      return _bOMListPage.ReturnTextFromToastPopup();
    }

    public string ValidateProjectHasNoBom()
    {
      _bOMListPage.ClickProjectNameBreadCrumb();
      _projectDetailPage.WaitUntilCreateNewBomButtonIsVisible();
      return _projectDetailPage.ReturnTextTotalBomsCount();
    }
  }
}
