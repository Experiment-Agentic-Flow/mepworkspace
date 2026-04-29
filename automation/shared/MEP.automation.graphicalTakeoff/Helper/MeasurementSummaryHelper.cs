using MEP.automation.core;
using MEP.automation.core.SauceLabs;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Xunit;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class MeasurementSummaryHelper
  {
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsPage _drawingsPage;
    private FileDownloadHelper _fileDownloadHelper;
    private WebDriverManager _webDriverManager;

    public MeasurementSummaryHelper
      (
      WebDriverManager webDriverManager,
      CanvasToasterPage canvasToasterPage,
      DrawingsPage drawingsPage,
      FileDownloadHelper fileDownloadHelper
      )
    {
      _webDriverManager = webDriverManager;
      _canvasToasterPage = canvasToasterPage;
      _drawingsPage = drawingsPage;
      _fileDownloadHelper = fileDownloadHelper;
    }

    #region Data

    private CanvasToasterMessages downloadMeasurementSummary = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[7];

    #endregion Data

    public void ValidateExcelFileContents()
    {
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _drawingsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote", StringComparison.OrdinalIgnoreCase))
      {
        Console.WriteLine("Remote execution: Skipping Excel content validation (file download already verified)");
        return;
      }

      // Expected values (order doesn't matter)
      List<List<string>> expectedRowValues = new List<List<string>>
    {
        new List<string> { "Count", "Length", "Area" },
        new List<string> { "Default", "29.87", "53.97", "Area", "Feet²", "No", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default","ItemDescription", "2", "8.67", "Length", "Feet", "Yes", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default", "LCN_QA", "3", "Count", "Ea", "No", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
    };

      List<List<string>> actualRowValues = new List<List<string>>();

      int currentRow = 2; // Start at row 2 (assuming row 1 is header)
      while (true)
      {
        List<string> row = _fileDownloadHelper.ReadExcelRowValues(expectedFileName, "Measurement Summary", currentRow);

        // Stop if we hit a completely empty row
        if (row == null || row.All(string.IsNullOrWhiteSpace))
          break;

        actualRowValues.Add(row);
        currentRow++;
      }

      // Sort both expected and actual using custom comparer
      var comparer = new RowComparer();
      expectedRowValues.Sort(comparer);
      actualRowValues.Sort(comparer);

      Assert.Equal(expectedRowValues, actualRowValues);
    }

    public void ValidateMeasurementSummaryIsDownloaded()
    {
      var driver = _canvasToasterPage.WebDriver;

      // Wait for the toaster message to appear - Validate Text
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadMeasurementSummary.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());

      // Set the expected file name with date suffix
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _drawingsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";

      // Wait for the file to be downloaded
      bool isFileDownloaded = FileDownloadHelper.WaitForFileDownload(expectedFileName, driver);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it
      var fileSizeInKb = FileDownloadHelper.GetDownloadedFileSizeInKb(expectedFileName, driver);
      Assert.Equal(7, fileSizeInKb);
    }

    public class RowComparer : IComparer<List<string>>
    {
      public int Compare(List<string> x, List<string> y)
      {
        if (x == null || y == null) return 0;

        int minLength = Math.Min(x.Count, y.Count);
        for (int i = 0; i < minLength; i++)
        {
          int result = string.Compare(x[i], y[i], StringComparison.OrdinalIgnoreCase);
          if (result != 0)
            return result;
        }

        return x.Count.CompareTo(y.Count);
      }
    }
  }
}
