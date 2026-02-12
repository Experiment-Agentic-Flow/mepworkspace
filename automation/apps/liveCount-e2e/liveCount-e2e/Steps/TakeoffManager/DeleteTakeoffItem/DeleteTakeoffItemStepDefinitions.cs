using liveCount_e2e.Pages.Toasts;
using liveCount_e2e.TestData.TakeoffManager.SelectAnnotation;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Toast;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

using MEP.automation.core.Helpers;

using Xunit.Sdk;
using MEP.automation.core.Pages;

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
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private AnnotationSelectionCoordinates annotationSelectionCoordinates = JsonConvert.DeserializeObject<AnnotationSelectionCoordinates>(File.ReadAllText(@"../../../TestData/TakeoffManager/SelectAnnotation/AnnotationSelectionCoordinates.json"));

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      ToastsPage toastsPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper,
      Spinners spinner
      )
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _toastsPage = toastsPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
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

    [When(@"clicks on delete icon and click  Yes Delete button in the prompt")]
    public void WhenClicksOnDeleteIconAndClickYesDeleteButtonInThePrompt()
    {
      _takeoffManagerTablePage.ClickDeleteButton();
      _takeoffManagerTablePage.ClickDeleteModalSubmit();
    }

    [When(@"the estimator selects an item in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnItemInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.SelectFirstItemInTheTakeoffManagerTable(0);
    }

    [When(@"the estimator selects an element in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnElementInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.SelectFirstElementInTheTakeoffManagerTable(0);
    }
  }
}
