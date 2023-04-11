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
    private BOMHelper _bOMHelper;
    private OrderFieldsData _orderFieldsData;
    private OrderHelper _orderHelper;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private MEP.automation.project.Helper.ProjectHelper _projectHelper;
    private Spinners _spinners;
    public string CreateProjectName = "CreateProject";

    public BOMSteps(BOMHelper bOMHelper, OrderHelper orderHelper, ProjectDetailPage projectDetailPage, ProjectHelper projectHelper, Spinners spinners)
  {
      _bOMHelper = bOMHelper;
      _orderHelper = orderHelper;
      _projectDetailPage = projectDetailPage; 
      _projectHelper = projectHelper;
      _spinners = spinners;
      InitializeDataClasses(0);
    }

  [When(@"the user creates a BOM")]
  public void WhenTheUserCreatesABOM()
  {
      _projectHelper.CreateProject(CreateProjectName, _projectFields);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _projectDetailPage.WaitUntilFeatureCardsIsVisible();
      _bOMHelper.CreateBOM(_orderFieldsData); 
    }

  [Then(@"the BOM is created")]
  public void ThenTheBOMIsCreated()
  {
    //Assert.Equal(expectedBOM, actualBOM);
  }

    private void InitializeDataClasses(int index)
    {
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[index];
      _orderFieldsData = JsonConvert.DeserializeObject<List<OrderFieldsData>>(File.ReadAllText(@"TestData/OrderFieldsData.json"))[index];
    }
  }
}
