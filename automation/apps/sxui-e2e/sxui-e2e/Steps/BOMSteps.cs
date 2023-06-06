using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Steps
{
  [Binding]
  public class BOMSteps
  {
    public string CreateProjectName = "CreateProject";
    private BOMHelper _bOMHelper;
    private OrderFieldsData _orderFieldsData;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private Spinners _spinners;

    public BOMSteps(BOMHelper bOMHelper, ProjectDetailPage projectDetailPage, ProjectHelper projectHelper, Spinners spinners)
    {
      _bOMHelper = bOMHelper;
      _projectDetailPage = projectDetailPage;
      _projectHelper = projectHelper;
      _spinners = spinners;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[0];
    }

    [Then(@"the BOM is created")]
    public void ThenTheBOMIsCreated()
    {
      //Assert.Equal(expectedBOM, actualBOM);
    }

    [When(@"the user creates a BOM")]
    public void WhenTheUserCreatesABOM()
    {
      _projectHelper.CreateProject(CreateProjectName, _projectFields);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _bOMHelper.CreateBOM(_orderFieldsData);
    }
  }
}
