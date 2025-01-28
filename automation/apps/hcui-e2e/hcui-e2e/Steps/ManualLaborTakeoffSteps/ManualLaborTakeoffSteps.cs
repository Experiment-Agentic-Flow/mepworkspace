using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ManualLaborTakeoffSteps
{
  [Binding]
  public class ManualLaborTakeoffSteps
  {
    private CommonHelper _commonHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData\CustomItems\ManualLaborCustomLibraryItem.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private int listIndex = 0;
    private Spinners _spinners;
    private SummaryPage _summaryPage;
    private string quantity = "10";
  

    public ManualLaborTakeoffSteps(CommonHelper commonHelper, ItemLibraryHelper itemLibraryHelper,
      ProjectHelper projectHelper, Spinners spinner, SummaryPage summary)
    {
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _spinners = spinner;
      _summaryPage = summary;
    }

    [When(@"the estimator creates a count based item")]
    public void WhenTheEstimatorCreatesACountBasedItem()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [When(@"the estimator take off a count item without drawing and labor one")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborOne()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off a count item without drawing and labor two")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborTwo()
    {
      SetLaborSteps("ElectricalLabor2");
    }

    [When(@"the estimator take off a count item without drawing and labor three")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborThree()
    {
      SetLaborSteps("ElectricalLabor3");
    }

    [When(@"the estimator take off a count item without drawing and labor neca normal")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborNecaNormal()
    {
      _commonHelper.CommonStepsTillNECANormalTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off a count item without drawing and labor neca difficult")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborNecaDifficult()
    {
      _commonHelper.CommonStepsTillNECADifficultTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off a count item without drawing and labor neca very difficult")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborNecaVeryDifficult()
    {
      _commonHelper.CommonStepsTillNECAVeryDifficultTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [Then(@"the item is displayed in the audit trail with labor one set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborOneSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor);
    }

    [Then(@"the item is displayed in the audit trail with labor two set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborTwoSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor2);
    }

    [Then(@"the item is displayed in the audit trail with labor three set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborThreeSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor3);
    }

    [Then(@"the item is displayed in the audit trail with labor neca normal set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaNormalSet()
    {
      AssertLaborValue(itemlibraryData[0].NecaNormal);
    }

    [Then(@"the item is displayed in the audit trail with labor neca difficult set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaDifficultSet()
    {
      AssertLaborValue(itemlibraryData[0].NecaDifficult);
    }

    [Then(@"the item is displayed in the audit trail with labor neca very difficult set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaVeryDifficultSet()
    {
      AssertLaborValue(itemlibraryData[0].NecaVeryDifficult); ;
    }

    //Mechanical
  
    [When(@"the estimator take off a count item without drawing and labor one for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborOneForMechanical()
    {
      SetLaborSteps("MechanicalLabor1");
    }

    [When(@"the estimator take off a count item without drawing and labor two for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborTowForMechanical()
    {
      SetLaborSteps("MechanicalLabor2");
    }

    [When(@"the estimator take off a count item without drawing and labor three for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborThreeForMechanical()
    {
      SetLaborSteps("MechanicalLabor3");
    }

    [Then(@"the item is displayed in the audit trail with labor one mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborOneMechanicalSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor);
    }

    [Then(@"the item is displayed in the audit trail with labor two mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborTwoMechanicalSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor2);
    }

    [Then(@"the item is displayed in the audit trail with labor three mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborThreeMechanicalSet()
    {
      AssertLaborValue(itemlibraryData[0].Labor3);
    }

    private void SetLaborSteps(string labor)
    {
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings(labor); 
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }
    private void AssertLaborValue(string laborValue)
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(laborValue, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }
  }
}
