using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.CustomItem;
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

    [Given(@"the estimator creates a count based item with labor one")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborOne()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor two")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborTwo()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor three")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborThree()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor neca normal")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborNecaNormal()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor neca difficult")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborNecaDifficult()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor neca very difficult")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborNecaVeryDifficult()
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
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("ElectricalLabor2");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }
    [When(@"the estimator take off a count item without drawing and labor three")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborThree()
    {
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("ElectricalLabor3");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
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
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor two set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborTwoSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor2, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor three set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborThreeSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor3, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor neca normal set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaNormalSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].NecaNormal, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor neca difficult set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaDifficultSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].NecaDifficult, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor neca very difficult set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborNecaVeryDifficultSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].NecaVeryDifficult, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    //Mechanical
    [Given(@"the estimator creates a count based item with labor one and mechanical")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborOneAndMechanical()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [Given(@"the estimator creates a count based item with labor two and mechanical")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborTwoAndMechanical()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }
    [Given(@"the estimator creates a count based item with labor three and mechanical")]
    public void GivenTheEstimatorCreatesACountBasedItemWithLaborThreeAndMechanical()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }

    [When(@"the estimator take off a count item without drawing and labor one for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborOneForMechanical()
    {
      CreateAndTakeoffItemSliderPage();
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor1");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off a count item without drawing and labor two for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborTowForMechanical()
    {
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor2");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [When(@"the estimator take off a count item without drawing and labor three for mechanical")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawingAndLaborThreeForMechanical()
    {
      _commonHelper.CommonStepsTillLaborTakeOffWithoutDrawings("MechanicalLabor3");
      _itemLibraryHelper.SearchForItemLibrary(itemlibraryData[0].Source);
      _itemLibraryHelper.TakeoffItem(itemlibraryData[0], quantity);
      _commonHelper.CommonStepsAfterTakeoff();
    }

    [Then(@"the item is displayed in the audit trail with labor one mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborOneMechanicalSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor two mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborTwoMechanicalSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor2, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is displayed in the audit trail with labor three mechanical set")]
    public void ThenTheItemIsDisplayedInTheAuditTrailWithLaborThreeMechanicalSet()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      Assert.Equal(itemlibraryData[0].Labor3, _summaryPage.ReturnTextForLabor(0));
      _projectHelper.DeleteAllProjects();
    }
    private void CreateAndTakeoffItemSliderPage()
    {
      _itemLibraryHelper.CommonStepsForMyContentSetUp();
      _commonHelper.CommonStepsToCreateList("Item Library");
      var item = new List<EstimateLineItemData>() { itemlibraryData[0] };
      _itemLibraryHelper.CreateItemAllFields(item, listIndex, toastMessageDataList[10], true);
    }
  }
}
