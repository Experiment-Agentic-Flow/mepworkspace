using System;
using System.IO;

namespace liveCount_e2e.Helper
{
  public class DrawingDownloadHelper
  {
    public static bool CheckFileExistence(string filename, double expectedFileSizeKB, string fileExtension)
    {
      string path = GetDownloadPath();
      string filePath = Path.Combine(path, filename + fileExtension);

      // Debug output
      Console.WriteLine($"Checking for file: {filePath}");

      if (CheckFileName(filePath) && CheckFileSize(filePath, expectedFileSizeKB))
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    private static bool CheckFileName(string filePath)
    {
      // Checks if file exists with the given name and extension
      if (File.Exists(filePath))
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    private static bool CheckFileSize(string filePath, double expectedFileSizeKB)
    {
      // Gets file information
      FileInfo thisFile = new FileInfo(filePath);

      // Gets the file size in kilobytes, rounded to the nearest whole number
      long actualFileSizeInKB = thisFile.Length / 1024;

      // Check for exact file size
      if (Math.Abs(actualFileSizeInKB - expectedFileSizeKB) < 0.0001)
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    private static string GetDownloadPath()
    {
      // Check the operating system
      if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
      {
        return System.Environment.GetEnvironmentVariable("USERPROFILE") + "\\Downloads";
      }
      else
      {
        return System.Environment.GetEnvironmentVariable("HOME") + "/Downloads";
      }
    }
  }
}
