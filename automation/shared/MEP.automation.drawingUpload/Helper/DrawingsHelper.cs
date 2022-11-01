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
    private DrawingsPage _drawingsPage;

    public DrawingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _drawingsPage = new DrawingsPage(webDriverManager);
    }

    public void UploadAnyPdfDrawing(string drawing)
    {
      _drawingsPage.UploadPdfDrawing(drawing);
    }

    public void WaitForAllDrawingsToBeUploaded(string drawing)
    {
      DateTime date = DateTime.Now;
      string uploadedDate = date.ToString("MM/dd/yyyy");
      switch (drawing)
      {
        case "SinglePage":
          _drawingsPage.WaitForUploadedDateTextToBePresent(0, uploadedDate);
          break;

        case "4Page":
          _drawingsPage.WaitForUploadedDateTextToBePresent(3, uploadedDate);
          break;

        default:
          Console.WriteLine("Drawing Name is invalid !!!" + drawing);
          break;
      }
    }

    public string[] ReturnTextActualDrawingNames()
    {
      var count = _drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualDrawingsNames = new string [count];

      for(var i = 0; i < count; i++)
      {
        ActualDrawingsNames [i] = _drawingsPage.ReturnTextDrawingName(i).ToString();
      }
      return ActualDrawingsNames; 
    }

    public string[] ReturnTextActualUploadedDate()
    {
      var count = _drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualUploadedDate = new string[count];

      for (var i = 0; i < count; i++)
      {
        ActualUploadedDate[i] =_drawingsPage.ReturnTextUploadedDate(i).ToString();
      }
      return ActualUploadedDate;
    }

    public string[] ReturnTextDrawingPageScaleDropdownOptions()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      var count = _drawingsPage.ReturnCountOfAllDrawingScaleOptions();
      var selector = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
      string[] ScaleOptions = new string[count];

      IList<IWebElement> ScaleOptions1 = _webDriverManager.WebDriver.FindElements(selector);

      for (var i = count -1; i >= 0; i--)
      {
        if (i > 12)
        {
          actions.MoveToElement((IWebElement)_drawingsPage.ScaleOptions.Last());
          actions.Perform();
        }
        else
        {
          actions.MoveToElement((IWebElement)_drawingsPage.ScaleOptions.First());
          actions.Perform();
        }
        ScaleOptions[i] = ScaleOptions1.ElementAt(i).Text;
      }
      return ScaleOptions;
    }

    public void ClickScaleDropdownSelectScale(int index, string drawingScale)
    {
      _drawingsPage.ClickNonActivatedScalesComboBox();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(index);
      _drawingsPage.MoveToScaleDropdown();
      IJavaScriptExecutor js = (IJavaScriptExecutor)_webDriverManager.WebDriver;
      js.ExecuteScript("window.scrollTo(0,10000)");
      _drawingsPage.ClickSpecificScaleInDropdown(drawingScale);
    }

    public void SetSingleScaleMultipleDrawings(string scale)
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickSetMultipleDrawingScaleButton();
      _drawingsPage.ClickFlyoutScale(scale);
    }

    public string[] ReturnScaleTextAllDrawings()
    {
      var count = _drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] AllAssignedScales = new string[count];

      for (var i = 0; i < count; i++)
      {
        AllAssignedScales[i] = _drawingsPage.ReturnTextAssignedDrawingScale(i).ToString();
      }
      return AllAssignedScales;
    }
  }
}





