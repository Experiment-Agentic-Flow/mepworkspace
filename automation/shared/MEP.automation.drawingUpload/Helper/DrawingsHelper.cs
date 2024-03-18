using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

namespace MEP.automation.drawingUpload.Helper
{
  public class DrawingsHelper
  {
    private ActionsHelper _actionsHelper;
    private DrawingsPage _drawingsPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public DrawingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _actionsHelper = new ActionsHelper(_webDriverManager);
      _drawingsPage = new DrawingsPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    public void ClickScaleDropdownSelectScale(int index, string drawingScale)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickNonActivatedScalesComboBox();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickDrawingScaleDropdownByIndex(index);
      _waitHelper.PowerNap("large");
      _drawingsPage.MoveToScaleDropdown();
      _waitHelper.PowerNap("large");
      if (drawingScale.Equals("oneEighthToOne"))
      {
        actions.MoveToElement((IWebElement)_drawingsPage.ScaleOptions.Last());
        actions.Perform();
      }
      _drawingsPage.ClickSpecificScaleInDropdown(drawingScale);
      _drawingsPage.ClickLeftToolBar();
    }

    public void ClickScaleDropdownUpdateScale(int index, string drawingScale)
    {
      _waitHelper.PowerNap("medium");
      _drawingsPage.ClickAssignedDrawingScale();
      _waitHelper.PowerNap();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(index);
      _waitHelper.PowerNap();
      _drawingsPage.ClickSpecificScaleInDropdown(drawingScale);
    }

    public void ClickStatusDropdownSelectStatus(int index, string drawingStatus)
    {
      _waitHelper.PowerNap();
      _drawingsPage.ClickNonActivatedStatusComboBox();
      _waitHelper.PowerNap();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(index);
      _drawingsPage.ClickSpecificStatusInDropdown(drawingStatus);
    }

    public void DeleteDrawings()
    {
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickDeleteDrawingsButton();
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

    public string[] ReturnTextActualDrawingNames()
    {
      var count = _drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualDrawingsNames = new string[count];

      for (var i = 0; i < count; i++)
      {
        ActualDrawingsNames[i] = _drawingsPage.ReturnTextDrawingName(i).ToString();
      }
      return ActualDrawingsNames;
    }

    public string[] ReturnTextActualUploadedDate()
    {
      var count = _drawingsPage.ReturnCountOfAllDrawingsDisplayed();
      string[] ActualUploadedDate = new string[count];

      for (var i = 0; i < count; i++)
      {
        ActualUploadedDate[i] = _drawingsPage.ReturnTextUploadedDate(i).ToString();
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

      for (var i = count - 1; i >= 0; i--)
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

    public void SetSingleScaleMultipleDrawings(int index)
    {
      Thread.Sleep(3000);
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _waitHelper.PowerNap();
      _drawingsPage.ClickSetMultipleDrawingScaleButton();
      _waitHelper.PowerNap();
      _drawingsPage.MoveToFlyoutScaleByIndex(index);
      _waitHelper.PowerNap();
      _drawingsPage.ClickFlyoutScaleByIndex(index);
      _waitHelper.PowerNap();
    }

    public void UploadAnyDrawing(string drawingFileName, FileExtension fileExtension)
    {
      _drawingsPage.UploadDrawing(drawingFileName, fileExtension);
    }

    public void UploadAnyDrawings(IEnumerable<(string fileName, FileExtension fileExtension)> drawings)
    {
      _drawingsPage.UploadDrawings(drawings);
    }

    public void UploadAnyDrawingToDocumentManager(string drawingFileName, FileExtension fileExtension)
    {
      _drawingsPage.UploadDrawingToDocumentManager(drawingFileName, fileExtension);
    }

    public void UploadDrawingsAndWaitToBeUploaded(IEnumerable<(string fileName, FileExtension fileExtension)> drawings)
    {
      UploadAnyDrawings(drawings);
      foreach (var drawing in drawings)
      {
        WaitForDrawingToBeUploaded(drawing.fileName);
      }
    }

    public void UploadFromDocumentManagerToJob(string drawingName)
    {
      _drawingsPage.ClickAddDrawingsButton();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickRootFolder(0);
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickFileItemLabel(0);
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickAddDrawingsConfirmButton();
      WaitForDrawingToBeUploaded(drawingName);
    }

    public void WaitForDrawingToBeUploaded(string drawingName)
    {
      _drawingsPage.WaitForDrawingNameToBeVisible(drawingName);
    }
  }
}
