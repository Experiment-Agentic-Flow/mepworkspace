using System.Threading;
using System;
using System.IO;
using Microsoft.IdentityModel.Tokens;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;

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
      if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows) || RuntimeInformation.IsOSPlatform(OSPlatform.Linux))
      {
        // For Windows and Linux, the default downloads folder can be accessed via the user's home directory
        string homePath = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        return System.IO.Path.Combine(homePath, "Downloads");
      }
      else
      {
        throw new NotSupportedException("This method is not supported on your operating system.");
      }
    }
  }
}
