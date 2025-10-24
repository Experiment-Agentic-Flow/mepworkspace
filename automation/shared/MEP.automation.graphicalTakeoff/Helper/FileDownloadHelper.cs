using ClosedXML.Excel;
using MEP.automation.core.SauceLabs;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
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

    public static long GetDownloadedFileSizeInKb(string downloadedFileName, IWebDriver driver)
    {
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote", StringComparison.OrdinalIgnoreCase))
      {
        return GetRemoteFileSizeInKb(downloadedFileName, driver);
      }

      return GetDownloadedFileSizeInKb(downloadedFileName);
    }

    public static bool WaitForFileDownload(string downloadedFileName)
    {
      string downloadsFolderPath = GetDownloadsFolderPath();
      string filePath = Path.Combine(downloadsFolderPath, downloadedFileName);
      int timeoutInSeconds = 60;
      int waitedTime = 0;
      const int waitInterval = 1000;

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

    public static bool WaitForFileDownload(string downloadedFileName, IWebDriver driver)
    {
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote", StringComparison.OrdinalIgnoreCase))
      {
        return WaitForRemoteFileDownload(downloadedFileName, driver);
      }

      return WaitForFileDownload(downloadedFileName);
    }

    private static bool WaitForRemoteFileDownload(string downloadedFileName, IWebDriver driver)
    {
      int timeoutInSeconds = 60;
      int waitedTime = 0;
      const int waitInterval = 2000;

      Console.WriteLine($"Waiting for remote file download: {downloadedFileName}");

      while (waitedTime < timeoutInSeconds * 1000)
      {
        string foundFile = GetDownloadedFileNameFromRemote(driver, downloadedFileName);

        if (foundFile != null)
        {
          Console.WriteLine($"Remote file found: {foundFile}");
          return true;
        }

        Console.WriteLine($"Remote file not found yet. Waiting {waitInterval / 1000} second(s)...");
        Thread.Sleep(waitInterval);
        waitedTime += waitInterval;
      }

      Console.WriteLine($"Remote file download timed out.");
      return false;
    }

    private static string GetDownloadedFileNameFromRemote(IWebDriver driver, string fileToLookFor)
    {
      string originalWindowHandle = driver.CurrentWindowHandle;

      try
      {
        string downloadFolderPath = "file:///C:/Users/sauce/Downloads";
        string downloadedFileNamesScript = "return Array.from(document.querySelectorAll('table a')).map(x => x.innerText);";

        // Open new window
        ((IJavaScriptExecutor)driver).ExecuteScript("window.open()");

        // Switch to new window
        var allWindows = driver.WindowHandles;
        string newWindow = allWindows.Last();
        driver.SwitchTo().Window(newWindow);

        // Navigate to download folder
        driver.Navigate().GoToUrl(downloadFolderPath);
        Thread.Sleep(1000);

        // Get list of files
        var fileNameList = (IReadOnlyCollection<object>)((IJavaScriptExecutor)driver).ExecuteScript(downloadedFileNamesScript);
        var fileFound = fileNameList?.FirstOrDefault(f => f.Equals(fileToLookFor));
        var result = fileFound?.ToString();

        // Close the new window
        driver.Close();

        // Switch back to original window
        driver.SwitchTo().Window(originalWindowHandle);

        return result;
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error checking remote file: {ex.Message}");

        // Try to switch back to original window
        try
        {
          driver.SwitchTo().Window(originalWindowHandle);
        }
        catch { }

        return null;
      }
    }

    private static long GetRemoteFileSizeInKb(string downloadedFileName, IWebDriver driver)
    {
      string originalWindowHandle = driver.CurrentWindowHandle;

      try
      {
        string downloadFolderPath = "file:///C:/Users/sauce/Downloads";

        // Open new window
        ((IJavaScriptExecutor)driver).ExecuteScript("window.open()");

        // Switch to new window
        var allWindows = driver.WindowHandles;
        string newWindow = allWindows.Last();
        driver.SwitchTo().Window(newWindow);

        // Navigate to download folder
        driver.Navigate().GoToUrl(downloadFolderPath);
        Thread.Sleep(1000);

        // Get file size using JavaScript
        var script = $@"
          var links = Array.from(document.querySelectorAll('table tr'));
          for (var i = 0; i < links.length; i++) {{
            var cells = links[i].querySelectorAll('td');
            if (cells.length >= 2) {{
              var fileName = cells[0].innerText.trim();
              var fileSize = cells[1].innerText.trim();
              if (fileName === '{downloadedFileName}') {{
                // Parse size (format is like '1.5 MB' or '500 KB')
                var sizeMatch = fileSize.match(/([0-9.]+)\s*(KB|MB|GB)/i);
                if (sizeMatch) {{
                  var value = parseFloat(sizeMatch[1]);
                  var unit = sizeMatch[2].toUpperCase();
                  if (unit === 'MB') return Math.floor(value * 1024);
                  if (unit === 'GB') return Math.floor(value * 1024 * 1024);
                  return Math.floor(value);
                }}
              }}
            }}
          }}
          return 0;
        ";

        var fileSizeInKb = Convert.ToInt64(((IJavaScriptExecutor)driver).ExecuteScript(script));

        // Close the new window
        driver.Close();

        // Switch back to original window
        driver.SwitchTo().Window(originalWindowHandle);

        Console.WriteLine($"Remote file size: {fileSizeInKb} KB");
        return fileSizeInKb;
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error getting remote file size: {ex.Message}");

        // Try to switch back to original window
        try
        {
          driver.SwitchTo().Window(originalWindowHandle);
        }
        catch { }

        return 0;
      }
    }

    public List<string> ReadExcelRowValues(string downloadedFileName, string sheetName, int row)
    {
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote", StringComparison.OrdinalIgnoreCase))
      {
        Console.WriteLine("Remote execution: Skipping Excel file content validation");
        return new List<string>();
      }

      // Local execution only
      var downloadsFolderPath = GetDownloadsFolderPath();
      var filePath = Path.Combine(downloadsFolderPath, downloadedFileName);
      var rowValues = new List<string>();

      using (var workbook = new XLWorkbook(filePath))
      {
        var worksheet = workbook.Worksheet(sheetName);
        var excelRow = worksheet.Row(row);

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
