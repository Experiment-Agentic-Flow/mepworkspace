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
    private WaitHelper _waitHelper;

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
      _waitHelper = waitHelper;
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
      _drawingsPage.IsDrawingAlreadySelected();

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

    public void UpdateDrawingNames(string action)
    {
      const string testDrawingName = "Test Drawing";
      const string multiPageDrawingName = "MultiPageDrawing3";

      void UpdateDrawingName(string drawingName)
      {
        _drawingsPage.ClickDrawingName();
        _waitHelper.PowerNap("xlarge");
        _drawingsPage.UpdateVersionedDrawingName(drawingName);
        _drawingsPage.IsValidationErrorMessageVisible();
      }

      void UpdatePreviousDrawingName(string drawingName)
      {
        _drawingsPage.ClickPreviousVersionedDrawingName();
        _waitHelper.PowerNap("xlarge");
        _drawingsPage.UpdatePreviousVersionedDrawingName(drawingName);
        _drawingsPage.IsValidationErrorMessageVisible();
      }

      switch (action)
      {
        case "Clear":
          _drawingsPage.ClickDrawingName();
          _drawingsPage.ClearDrawingName();
          _drawingsPage.IsValidationErrorMessageVisible();

          // Commented out due to HON-34985 > restore once fixed
          //UpdateDrawingName(testDrawingName);
          //_waitHelper.PowerNap("large");
          //_drawingsPage.ClickShowPreviousVersionsButton();
          //_waitHelper.PowerNap("large");

          //_drawingsPage.ClickPreviousVersionedDrawingName();
          //_drawingsPage.ClearPreviousVersionedDrawingName();
          break;

        case "Update":
          UpdateDrawingName(multiPageDrawingName);
          // Commented out due to HON-34985 > restore once fixed
          //UpdateDrawingName(testDrawingName);
          //_waitHelper.PowerNap("large");
          //_drawingsPage.ClickShowPreviousVersionsButton();
          //_waitHelper.PowerNap("large");

          //UpdatePreviousDrawingName(testDrawingName);
          break;

        default:
          throw new ArgumentException("Invalid action. Please provide 'Clear' or 'Update'.");
      }
    }

    public void UpdateVersionNumbers(VersioningActionType actionType)
    {
      const int currentVersionNumber = 0;
      const int previousVersionNumber = 1;

      void EditCurrentDrawingVersion(string versionNumber)
      {
        _drawingsPage.ClickDrawingVersionNumber(currentVersionNumber);
        _drawingsPage.EnterDrawingVersionNumber(versionNumber);
        _waitHelper.PowerNap("xlarge");
      }

      void EditPreviousDrawingVersion(string versionNumber)
      {
        _drawingsPage.ClickSubDrawingVersionNumber(0);
        
        _drawingsPage.SendKeysSubDrawingVersionNumber(versionNumber);
        _waitHelper.PowerNap("xlarge");
      }

      switch (actionType)
      {
        case VersioningActionType.duplicate:

          EditCurrentDrawingVersion("v1");
          EditCurrentDrawingVersion("v2");

          _drawingsPage.ClickShowPreviousVersionsButton();
          _waitHelper.PowerNap("xlarge");

          EditPreviousDrawingVersion("v2");
          break;

        case VersioningActionType.edit:

          EditCurrentDrawingVersion("This is a New Version");

          _drawingsPage.ClickShowPreviousVersionsButton();
          _waitHelper.PowerNap("xlarge");

          EditPreviousDrawingVersion("This is a Previous Version");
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

    public void VerifyDrawingVersions(List<Drawings> drawingData)
    {
      for (int index = 0; index < drawingData.Count; index++)
      {
        _lc_AssertHelper.DrawingsAssertHelper(drawingData[index], index);

        if (index == 0)
        {
          _waitHelper.PowerNap("large");
          _drawingsPage.ClickShowPreviousVersionsButton();
          _waitHelper.PowerNap("large");
        }
      }
    }

    #endregion Helper Methods
  }
}
