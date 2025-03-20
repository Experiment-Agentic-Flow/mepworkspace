using ClosedXML.Excel;
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class FileDownloadHelper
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

    public List<string> ReadExcelRowValues(string downloadedFileName, string sheetName, int row)
    {
      var downloadsFolderPath = GetDownloadsFolderPath();
      var filePath = Path.Combine(downloadsFolderPath, downloadedFileName);

      var rowValues = new List<string>();

      using (var workbook = new XLWorkbook(filePath))
      {
        var worksheet = workbook.Worksheet(sheetName);
        var excelRow = worksheet.Row(row); // Row is 1-based

        // Iterate through all the cells in the row and add their values to the list
        foreach (var cell in excelRow.CellsUsed())
        {
          rowValues.Add(cell.GetString());
        }
      }

      return rowValues;
    }

    private static string GetDownloadsFolderPath()
    {
      return RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
        ? $"{Environment.GetEnvironmentVariable("USERPROFILE")}\\Downloads"
        : $"{Environment.GetEnvironmentVariable("HOME")}/Downloads";
    }
  }
}
