using System.Threading;
using System;
using System.IO;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class DrawingDownloadHelper
  {
    public bool IsFileDownloaded(string fileName)
    {
      string downloadpath = GetDownloadFolderPath();

      // wait for file to be downloaded
      Thread.Sleep(5000);
      string filePath = Path.Combine(downloadpath, fileName);
      bool isDownloaded = File.Exists(filePath);

      if (isDownloaded)
      {
        //delete the downloaded file
        File.Delete(filePath);
      }
      return isDownloaded;
    }

    private static string GetDownloadFolderPath()
    {
      string os = Environment.OSVersion.Platform.ToString().ToLower();
      string userProfilePath = Environment.GetEnvironmentVariable("USERPROFILE");

      if (os.Contains("win") && userProfilePath != null)
      {
        // windows download folder path
        return Path.Combine(userProfilePath, "Downloads");
      }
      else if (os.Contains("nix") || os.Contains("nux"))
      {
        // linux download folder path
        return "/usr/local/bamboo-agent-home/xml-data/build-dir/MEPLCC-LCUI-E2EJOB/automation/apps/liveCount-e2e/liveCount-e2e/bin/Debug/net6.0/Download";
      }
      else
      {
        // returns a default value for unsupported opertating systems
        return "non supported operating system";
      }
    }
  }
}
