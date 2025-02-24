using liveCount_e2e.Pages.BatchDrawingVersioning;
using liveCount_e2e.TestData.Drawings;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using System.Collections.Generic;

namespace liveCount_e2e.Helper
{
  public class BatchDrawingVersioningHelper
  {
    #region Global / Private Variables

    private BatchDrawingVersioningPage _batchDrawingVersioningPage;
    private DrawingsPage _drawingsPage;
    private LC_AssertHelper _lc_AssertHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    #endregion Global / Private Variables

    #region Constructor

    public BatchDrawingVersioningHelper(BatchDrawingVersioningPage batchDrawingVersioningPage, DrawingsPage drawingsPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage, Spinners spinner,
      WaitHelper waitHelper, LC_AssertHelper lC_AssertHelper
      )
    {
      _batchDrawingVersioningPage = batchDrawingVersioningPage;
      _drawingsPage = drawingsPage;
      _lc_AssertHelper = lC_AssertHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Helper Methods

    public void NavigateToDrawingsAndVerifyAnnotations()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsPage.IsDrawingContainsTakeoffAnnotations();
    }

    public void ProcessBatchDrawingVersioning()
    {
      // Open Version Drawings Menu
      _drawingsPage.ClickVersionDrawingsMenuButton();
      _drawingsPage.IsVersionDrawingsContainerDisplayed();
      _drawingsPage.IsDrawingAlreadySelected();
      _batchDrawingVersioningPage.IsVersionDrawingsCancelButtonDisplayed();

      _waitHelper.PowerNap("large");

      // Continue with Versioning Process
      _batchDrawingVersioningPage.ClickVersionDrawingsContinueButton();
      _waitHelper.PowerNap("large");

      _batchDrawingVersioningPage.SelectCurrentVersions();
      _waitHelper.PowerNap("large");

      _batchDrawingVersioningPage.SelectNewestVersions();
      _waitHelper.PowerNap("large");

      _batchDrawingVersioningPage.ClickLinkButton();
      _waitHelper.PowerNap("large");

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      // Finalize Versioning
      _batchDrawingVersioningPage.ClickLinkedDrawings();
      _batchDrawingVersioningPage.IsUnlinkDrawingButtonDisplayed();
      _batchDrawingVersioningPage.ClickCopyAnnotationsToNewVersionsButton();

      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void VerifyDrawingVersioningSuccessSnackBar(string SnackBarMessage)
    {
      _batchDrawingVersioningPage.IsDrawingVersioningSuccessSnackBarDisplayed();
      _batchDrawingVersioningPage.VerifyDrawingVersioningSucessSnackBarMessage(SnackBarMessage);
    }

    public void VerifyDrawingVersions(List<Drawings> drawingData)
    {
      for (int index = 0; index < drawingData.Count; index++)
      {
        _lc_AssertHelper.DrawingsAssertHelper(drawingData[index], index);

        if (index == 0)
        {
          _drawingsPage.ClickShowPreviousVersionsButton();
          _waitHelper.PowerNap("large");
        }
      }
    }

    #endregion Helper Methods
  }
}
