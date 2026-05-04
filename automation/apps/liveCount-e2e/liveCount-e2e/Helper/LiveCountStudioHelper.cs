using liveCount_e2e.Pages.LiveCountStudio;
using MEP.automation.drawingUpload.Pages;
using System;
using System.Collections.Generic;

namespace liveCount_e2e.Helper
{
  public class LiveCountStudioHelper
  {
    private readonly LiveCountStudioPage _liveCountStudioPage;
    private readonly DrawingsPage _drawingsPage;

    public LiveCountStudioHelper(LiveCountStudioPage liveCountStudioPage, DrawingsPage drawingsPage)
    {
      _liveCountStudioPage = liveCountStudioPage;
      _drawingsPage = drawingsPage;
    }

    public void CreateNewLcStudioJob()
    {
      string uniqueJobName = $"LC Studio E2E {DateTime.Now:MMddHHmmss}";
      _liveCountStudioPage.WaitForPageToBeReady();
      _liveCountStudioPage.WaitForCreateJobButtonToBeClickable();
      _liveCountStudioPage.CreateJobWithSignalRRetry(uniqueJobName);
      _liveCountStudioPage.WaitForPageToBeReady();
      _liveCountStudioPage.SwitchToLiveCountIframe();
    }

    public void UploadAnyDrawingsLcStudio(IEnumerable<(string fileName, FileExtension fileExtension)> drawings) =>
      _liveCountStudioPage.UploadDrawingsLcStudio(drawings);

    public void UploadDrawingsAndWaitToBeUploadedLcStudio(IEnumerable<(string fileName, FileExtension fileExtension)> drawings)
    {
      UploadAnyDrawingsLcStudio(drawings);
      foreach (var drawing in drawings)
      {
        _drawingsPage.WaitForDrawingNameToBeVisible(drawing.fileName);
      }
    }

    public void ValidateConsoleAndClear(double area, double length, int pts, int segs, string uom, int measurementIndex = 0)
    {
      _liveCountStudioPage.VerifySignalRUpdateTakeoffDataMessage(area, length, pts, segs, uom, measurementIndex);
      _liveCountStudioPage.ClearBrowserConsole();
    }
  }
}
