using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

namespace liveCount_e2e.Helper
{
  public class DownloadHelper
  {
    public static long GetDownloadedFileSizeInKb(string downloadedFileName)
    {
      var downloadsFolderPath = GetDownloadsFolderPath();
      var filePath = Path.Combine(downloadsFolderPath, downloadedFileName);

      var fileInfo = new FileInfo(filePath);

      var fileSizeInKb = fileInfo.Length / 1024;
      return fileSizeInKb;
    }

    public static bool WaitForFileDownload(string downloadedFileName)
    {
      string downloadsFolderPath = GetDownloadsFolderPath();
      string filePath = Path.Combine(downloadsFolderPath, downloadedFileName);
      int timeoutInSeconds = 60; // Set timeout to 1 minute
      int waitedTime = 0;
      const int waitInterval = 1000; // Check every second

      while (waitedTime < timeoutInSeconds * 1000)
      {
        if (File.Exists(filePath))
        {
          Console.WriteLine($"File found: {filePath}");
          return true;
        }

        Console.WriteLine($"File not found yet. Waiting {waitInterval / 1000} second(s)...");
        Thread.Sleep(waitInterval);
        waitedTime += waitInterval;
      }

      Console.WriteLine("File download timed out.");
      return false;
    }

    private static string GetDownloadsFolderPath()
    {
      return RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
        ? $"{Environment.GetEnvironmentVariable("USERPROFILE")}\\Downloads"
        : $"{Environment.GetEnvironmentVariable("HOME")}/Downloads";
    }
  }
}
