using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class BOMSteps
  {
    private static List<BOMFieldsData> _bOMFieldsDataAll;
    private BOMDetailPage _bomdetailPage;
    private BOMFieldsData _bOMFieldsAccubidClassic;
    private BOMHelper _bOMHelper;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private Spinners _spinners;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public BOMSteps(BOMHelper bOMHelper, ProjectDetailPage projectDetailPage, ProjectHelper projectHelper, Spinners spinners, BOMDetailPage bomdetailPage)
    {
      _bOMHelper = bOMHelper;
      _projectDetailPage = projectDetailPage;
      _projectHelper = projectHelper;
      _spinners = spinners;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bOMFieldsDataAll = JsonConvert.DeserializeObject<List<BOMFieldsData>>(File.ReadAllText(@"TestData/BOMFieldsData.json"));
      _bOMFieldsAccubidClassic = _bOMFieldsDataAll[0];
      _bomdetailPage = bomdetailPage;
    }

    [Then(@"the BOM is created")]
    public void ThenTheBOMIsCreated()
    {
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedNumberOfItems, _bomdetailPage.ReturnItemCount());
      Assert.Equal(_bOMFieldsAccubidClassic.Name, _bomdetailPage.ReturnBOMName());
      Assert.Equal(_bOMFieldsAccubidClassic.ProjectName, _bomdetailPage.ReturnProjectName());
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedManufacturer, _bomdetailPage.ReturnManufacturerName());
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedCatalogNumber, _bomdetailPage.ReturnCatalogNumber());
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedDescription, _bomdetailPage.ReturnItemDescription());
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedOrderedQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal(_bOMFieldsAccubidClassic.ExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity());
    }

    [When(@"the user creates an Accubid Classic BOM")]
    public void WhenTheUserCreatesAnAccubidClassicBOM()
    {
      _projectHelper.CreateProject(_bOMFieldsAccubidClassic.ProjectName, _projectFields);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic);
    }
  }
}
