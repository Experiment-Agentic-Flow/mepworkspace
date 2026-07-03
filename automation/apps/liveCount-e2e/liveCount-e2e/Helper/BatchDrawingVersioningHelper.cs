using liveCount_e2e.Pages.BatchDrawingVersioning;
using liveCount_e2e.TestData.Drawings;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using System;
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

    #endregion Global / Private Variables

    #region Constructor

    public BatchDrawingVersioningHelper(BatchDrawingVersioningPage batchDrawingVersioningPage, DrawingsPage drawingsPage,
      LC_AssertHelper lC_AssertHelper, LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      Spinners spinner, WaitHelper waitHelper
      )
    {
      _batchDrawingVersioningPage = batchDrawingVersioningPage;
      _drawingsPage = drawingsPage;
      _lc_AssertHelper = lC_AssertHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
    }

    #endregion Constructor

    #region Helper Methods

    public enum VersioningActionType
    {
      duplicate,
      edit
    }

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
      _batchDrawingVersioningPage.WaitUntilContinueButtonIsClickable();

      // Continue with Versioning Process
      _batchDrawingVersioningPage.ClickVersionDrawingsContinueButton();
      _batchDrawingVersioningPage.IsCurrentVersionVisible();
      _batchDrawingVersioningPage.SelectCurrentVersions();
      _batchDrawingVersioningPage.SelectNewestVersions();
      _batchDrawingVersioningPage.ClickLinkButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      // Finalize Versioning
      _batchDrawingVersioningPage.ClickLinkedDrawings();
      _batchDrawingVersioningPage.IsUnlinkDrawingButtonDisplayed();
      _batchDrawingVersioningPage.ClickCopyAnnotationsToNewVersionsButton();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void UpdateDrawingNames(string action)
    {
      const string multiPageDrawingName = "MultiPageDrawing3";

      switch (action)
      {
        case "Clear":
          _drawingsPage.ClickDrawingName();
          _drawingsPage.ClearDrawingName();
          _drawingsPage.IsValidationErrorMessageVisible();
          break;

        case "Update":
          _drawingsPage.ClickDrawingName();
          _drawingsPage.UpdateVersionedDrawingName(multiPageDrawingName);
          _drawingsPage.IsValidationErrorMessageVisible();
          break;

        default:
          throw new ArgumentException("Invalid action. Please provide 'Clear' or 'Update'.");
      }
    }

    public void UpdateVersionNumbers(VersioningActionType actionType)
    {
      const int currentVersionNumber = 0;

      void EditDrawingVersion(string versionNumber)
      {
        _drawingsPage.ClickDrawingVersionNumber(currentVersionNumber);
        _drawingsPage.EnterDrawingVersionNumber(versionNumber);
      }

      switch (actionType)
      {
        case VersioningActionType.duplicate:
          EditDrawingVersion("v1");
          EditDrawingVersion("v2");
          break;

        case VersioningActionType.edit:
          EditDrawingVersion("This is a New Version");
          break;

        default:
          throw new ArgumentOutOfRangeException(nameof(actionType), actionType, null);
      }
    }

    public void VerifyDrawingVersioningSuccessSnackBar(string SnackBarMessage)
    {
      _batchDrawingVersioningPage.IsDrawingVersioningSuccessSnackBarDisplayed();
      _batchDrawingVersioningPage.VerifyDrawingVersioningSucessSnackBarMessage(SnackBarMessage);
    }

    //public void VerifyDrawingVersions(List<Drawings> drawingData)
    //{
    //  for (int index = 0; index < drawingData.Count; index++)
    //  {
    //    _lc_AssertHelper.DrawingsAssertHelper(drawingData[index], index);
    //  }
    //}

    public void VerifyDrawingVersion(Drawings drawingData, int cardIndex = 0)
    {
      _lc_AssertHelper.DrawingsAssertHelper(drawingData, cardIndex);
    }

    #endregion Helper Methods
  }
}
