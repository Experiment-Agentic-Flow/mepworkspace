using MEP.automation.core;
using MEP.automation.drawingUpload.Pages;
using System.Linq;
using System.Threading;
using System;

namespace MEP.automation.drawingUpload.Helper
{
  public class DrawingsHelper
  {
    private WebDriverManager _webDriverManager;

    public DrawingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public void UploadAnyPdfDrawing(string drawing)
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      drawingsPage.UploadPdfDrawing(drawing);
    }

    public void WaitForAllDrawingsToBeUploaded(int pages)
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);

      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
   
      drawingsPage.IsDrawingDisplayedAtIndex(pages - 1);
      drawingsPage.IsUploadedDateTextPresent(uploadedDate, pages - 1);
    }

    public static void DrawingNames[] ReturnTextAllDrawingNames()
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);

      var count = drawingsPage.ReturnCountOfAllDrawingsDisplayed();

      for (var i = 0; i < count; i++)
      {
        drawingsPage.ReturnTextDrawingName(i);
      }
      return DrawingNames;
    }

    //public static ArtworkData[] GetDataRecords(int UsersID)
    //{
    //  ArtworkData[] Labels;
    //  Labels = new ArtworkData[3];

    //  return Labels;
    //}

  }
}





