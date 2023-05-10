using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.Summary;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemLaborSteps
  {
    private ProjectHelper _projectHelper;
    private SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;    
    private WaitHelper _waitHelper;

    private SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[5];
    private SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[1];
    private SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditLabor.json"))[0];

    private int[] xyCoords = { 0, 0, 500, 0 };

    public EditItemLaborSteps(ProjectHelper projectHelper, SummaryHelper summaryHelper, SummaryPage summaryPage, WaitHelper waitHelper)
    {
      _projectHelper = projectHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;      
      _waitHelper = waitHelper;
    }

    [When(@"the estimator edits labor for the custom item")]
    public void WhenTheEstimatorEditsLaborForTheCustomItem()
    {
      _summaryHelper.UpdateLabor(_summaryDataForCustomItems.LaborHrs, 16, false);
    }

    [Then(@"the total labor on grid and total labor on the footer for the custom item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheCustomItemIsCorrect()
    {
      AssertHelper(_summaryDataForCustomItems.UpdatedTotalLaborOnFooter, false);
    }

    [When(@"the estimator edits labor for the content search item")]
    public void WhenTheEstimatorEditsLaborForTheContentSearchItem()
    {
      _summaryHelper.UpdateLabor(_summaryDataForContentSearchItems.LaborHrs, 16, false);
    }

    [Then(@"the total labor on grid and total labor on the footer for the content search item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheContentSearchItemIsCorrect()
    {
      AssertHelper(_summaryDataForContentSearchItems.UpdatedTotalLaborOnFooter, false);
    }

    [When(@"the estimator edits labor for the assembly item")]
    public void WhenTheEstimatorEditsLaborForTheAssemblyItem()
    {
      _summaryHelper.UpdateLabor(_summaryDataForAssemblyItems.LaborHrs, 16, false);
    }

    [Then(@"the total labor on grid and total labor on the footer for the assembly item is correct")]
    public void ThenTheTotalLaborOnGridAndTotalLaborOnTheFooterForTheAssemblyItemIsCorrect()
    {
      AssertHelper(_summaryDataForAssemblyItems.UpdatedTotalLaborOnFooter, false);
    }

    private void AssertHelper(string totalLaborInFooter, bool scroll)
    {
      _waitHelper.PowerNap("large");
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
        _waitHelper.PowerNap("large");
      }
      Assert.Equal(totalLaborInFooter, _summaryPage.ReturnTotalLaborInFooter());
      _projectHelper.DeleteAllProjects();
    }
  }
}
