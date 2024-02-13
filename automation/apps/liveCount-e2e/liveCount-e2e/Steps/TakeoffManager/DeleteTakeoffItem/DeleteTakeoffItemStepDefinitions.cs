using liveCount_e2e.Pages.Toasts;
using liveCount_e2e.TestData.TakeoffManager.SelectAnnotation;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Toast;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.TakeoffManager.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemStepDefinitions
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"TestData/Toast/ToastMessages.json"));
    private ToastsPage _toastsPage;
    private AnnotationSelectionCoordinates annotationSelectionCoordinates = JsonConvert.DeserializeObject<AnnotationSelectionCoordinates>(File.ReadAllText(@"../../../TestData/TakeoffManager/SelectAnnotation/AnnotationSelectionCoordinates.json"));

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      ToastsPage toastsPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _toastsPage = toastsPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the annotation linked to the Count quantity field should be deleted")]
    public void ThenTheAnnotationLinkedToTheCountQuantityFieldShouldBeDeleted()
    {
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(annotationSelectionCoordinates.MouseDragCoordinates);
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen());
    }

    [Then(@"the delete confirmation toast should be displayed")]
    public void ThenTheDeleteConfirmationToastShouldBeDisplayed()
    {
      _toastsPage.WaitForVisibilityOfToastMessage();
      Assert.Equal(_toastMessages.TakeoffItemDelete, _toastsPage.ReturnToastMessage());
      _toastsPage.WaitForInvisibilityOfToastMessage();
    }

    [When(@"clicks the delete button")]
    public void WhenClicksTheDeleteButton()
    {
      _takeoffManagerTablePage.ClickDeleteButton();
    }

    [When(@"the estimator selects an item in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnItemInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _takeoffManagerTablePage.SelectFirstItemInTheTakeoffManagerTable();
    }
  }
}
