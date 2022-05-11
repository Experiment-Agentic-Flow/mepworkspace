using MEP.automation.core;
using MEP.automation.drawingUpload.Pages;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using System;
using OpenQA.Selenium;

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

    public string[] ReturnTextActualDrawingNames()
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      var count = drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualDrawingsNames = new string [count];

      for(var i = 0; i < count; i++)
      {
        ActualDrawingsNames [i] = drawingsPage.ReturnTextDrawingName(i).ToString();
      }
      return ActualDrawingsNames; 
    }

    public string[] ReturnTextActualUploadedDate()
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      var count = drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualUploadedDate = new string[count];

      for (var i = 0; i < count; i++)
      {
        ActualUploadedDate[i] = drawingsPage.ReturnTextUploadedDate(i).ToString();
      }
      return ActualUploadedDate;
    }

    public string[] ReturnTextDrawingPageScaleDropdownOptions()
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      var count = drawingsPage.ReturnCountOfAllDrawingScaleOptions();
      var selector = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
      string[] ScaleOptions = new string[count];

      IList<IWebElement> ScaleOptions1 = _webDriverManager.WebDriver.FindElements(selector);

      for (var i = count -1; i >= 0; i--)
      {
        if (i > 12)
        {
          actions.MoveToElement((IWebElement)drawingsPage.ScaleOptions.Last());
          actions.Perform();
        }
        else
        {
          actions.MoveToElement((IWebElement)drawingsPage.ScaleOptions.First());
          actions.Perform();
        }
        ScaleOptions[i] = ScaleOptions1.ElementAt(i).Text;
      }
      return ScaleOptions;
    }

    public void SetSingleScaleMultipleDrawings(string scale)
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      drawingsPage.ClickSelectAllDrawingsCheckBox();
      drawingsPage.ClickSetMultipleDrawingScaleButton();
      drawingsPage.ClickFlyoutScale(scale);
    }

    public string[] ReturnScaleTextAllDrawings()
    {
      DrawingsPage drawingsPage = new DrawingsPage(_webDriverManager);
      var count = drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      var j = 0;
      string[] AllAssignedScales = new string[count];
   
      for (var i = 1; i < count * 2; i += 2)
      {
        drawingsPage.ClickDrawingScaleByIndex(i);

        AllAssignedScales[j] = drawingsPage.ReturnTextAssignedDrawingScale(j).ToString();
        j++;
        drawingsPage.ClickDrawingScaleByIndex(i);
      }
      return AllAssignedScales;
    }
  }
}





