using TechTalk.SpecFlow;
using hcui_e2e.Pages.Estimates;
using MEP.automation.core.Pages;
using System.Collections.Generic;
using System.IO;
using Newtonsoft.Json;
using hcui_e2e.Helpers.Estimates;
using MEP.automation.project.Helper;

namespace hcui_e2e.Steps.EstimatesSteps;

[Binding]
public class DuplicateEstimateSteps
{
    private  EstimatesPage _estimatesPage;
    private EstimateHelper _estimateHelper;
    private ProjectHelper _projectHelper;
    private Spinners _spinners;
    private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
    public DuplicateEstimateSteps(EstimatesPage estimatesPage, EstimateHelper estimateHelper, ProjectHelper projectHelper, Spinners spinners)
    {
        _estimatesPage = estimatesPage;
        _estimateHelper = estimateHelper;
        _projectHelper = projectHelper;
        _spinners = spinners;
    }

    [When(@"the estimator duplicates the estimate")]
    public void WhenTheEstimatorDuplicatesTheEstimate()
    {
        _estimatesPage.ClickFirstEstimateDisplayed();
        _estimatesPage.ClickDuplicateEstimateButton();
        _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    [Then(@"the details for the duplicated estimate are displayed in all estimates page")]
    public void ThenTheDetailsForTheDuplicatedEstimateAreDisplayedInAllEstimatesPage()
    {
      _estimateHelper.VerifyCreateEstimateRowInAllEstimatesPage(_createEstimateData, 0);
    }

    [Then(@"the details for the duplicated estimate are displayed in edit dialog")]
    public void ThenTheDetailsForTheDuplicatedEstimatAreDisplayedInEditDialog()
    {
       _estimateHelper.VerifyDuplicatedEstimateInEditEstimateDialog(_createEstimateData);
       _projectHelper.DeleteAllProjects();
    }
}
