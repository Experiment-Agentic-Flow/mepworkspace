using MEP.automation.core;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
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
      // Sources
      // https://zetcode.com/csharp/excel/
      // https://stackoverflow.com/questions/29655498/reading-from-excel-file-using-closedxml

      // Set the expected file name with date suffix
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _drawingsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";

      // expected values for each row : note Row 1 is the header row and omitted
      List<List<string>> expectedRowValues = new List<List<string>>
    {
        new List<string> { "Default", "0", "29.87", "53.97", "Area", "Feet²", "No", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default", "2", "8.67", "0", "Length", "Feet", "Yes", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
        new List<string> { "Default", "3", "0", "0", "Count", "Ea", "No", "SinglePage", "lcselenium@trimbleautomation.com trimbleautomation.com" },
    };

      for (int i = 0; i < expectedRowValues.Count; i++)
      {
        // Read the actual row values from the Excel file, starting at row 2
        List<string> actualRowValues = _fileDownloadHelper.ReadExcelRowValues(expectedFileName, "Annotations", i + 2);

        Assert.Equal(expectedRowValues[i], actualRowValues);
      }
    }

    public void ValidateMeasurementSummaryIsDownloaded()
    {
      // Wait for the toaster message to appear - Validate Text
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadMeasurementSummary.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());

      // Set the expected file name with date suffix
      string dateSuffix = DateTime.Now.ToString("yyyyMMdd");
      string fileName = _drawingsPage.ReturnJobNameTextHeader();
      string expectedFileName = $"{fileName}_{dateSuffix}.xlsx";

      // Wait for the file to be downloaded
      bool isFileDownloaded = FileDownloadHelper.WaitForFileDownload(expectedFileName);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it
      var fileSizeInKb = FileDownloadHelper.GetDownloadedFileSizeInKb(expectedFileName);
      Assert.Equal(4, fileSizeInKb);
    }
  }
}
