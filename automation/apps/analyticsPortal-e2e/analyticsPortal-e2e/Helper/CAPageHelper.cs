using analyticsPortal_e2e.Pages;
using iText.Kernel.Pdf;
using iText.Kernel.Pdf.Canvas.Parser;
using iText.Kernel.Pdf.Canvas.Parser.Listener;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Text;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class CAPageHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly HelpPage _helpPage;
    private readonly DataHelper _dataHelper;
    private readonly TidPage _tidPage;

    public CAPageHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _tidPage = new TidPage(_webDriverManager);
    }

    public List<string> GetAllContactInfoLinks()
    {
      List<string> contactLinks = _helpPage.GetAllContactInfoLinks();
      contactLinks[3] = _helpPage.FindContactInfoTwitterLink();
      contactLinks[4] = _helpPage.FindContactInfoFacebookLink();
      contactLinks[5] = _helpPage.FindContactInfoYoutubeLink();
      contactLinks[6] = _helpPage.FindContactInfoLinkedinLink();
      return contactLinks;
    }

    public bool IsContactInfoModalOpen()
    {
      bool result = false;
      bool modal = _helpPage.IsContactInfoModalOpen();        
      string text = _helpPage.ContactInformationModalTitle();
      if (modal && text == "Contact Information")
      {
        result = true;
      }
      return result;
    }

    public bool IsPdfOpenedInNewBrowserTab(string pdfTitle)
    {
      bool hasExpectedText = false;
      bool hasExpectedPageCount = false;
      int numPages;
      var browserTabs = _webDriverManager.WebDriver.WindowHandles;
      _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[1]);

      List<string> pdfData = _dataHelper.GetHelpPDFdata(pdfTitle);      // read in expected results from test data (JSON file)
      string pdfUrl = _webDriverManager.WebDriver.Url;
      string pdftext = ExtractTextFromPDF(@pdfUrl);
      numPages = ExtractPageCountFromPDF(@pdfUrl);

      if (!string.IsNullOrEmpty(pdftext))
      {
        hasExpectedText = pdftext.Contains(pdfData[0]);                 // check expected text in PDF
        hasExpectedPageCount = Int32.Parse(pdfData[1]) == numPages;     // check expected number of pages in PDF
      }

      _waitHelper.PowerNap("large");
      _webDriverManager.WebDriver.Close();                              // close browser tab, switch back to original tab
      _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[0]);

      return hasExpectedText && hasExpectedPageCount; 
    }

    public static string ExtractTextFromPDF(string pdfFile)            // Create a reader for the PDF document
    {
      StringBuilder result = new StringBuilder();
      PdfReader reader = new PdfReader(pdfFile);
      PdfDocument pdfDoc = new PdfDocument(reader);
      int numberOfPages = pdfDoc.GetNumberOfPages();

      for (int page = 1; page <= numberOfPages; page++)
      {
        SimpleTextExtractionStrategy strategy = new SimpleTextExtractionStrategy();
        string pageText = PdfTextExtractor.GetTextFromPage(pdfDoc.GetPage(page), strategy);
        result.Append(pageText);
      }
      return result.ToString();
    }

    public static int ExtractPageCountFromPDF(string pdfFile)       
    {
      PdfReader reader = new PdfReader(pdfFile);
      PdfDocument pdfDoc = new PdfDocument(reader);
      int numberOfPages = pdfDoc.GetNumberOfPages();

      return numberOfPages;
    }

    public bool IsLicensingPortalOpenInNewBrowserTab()        
    {
      var browserTabs = _webDriverManager.WebDriver.WindowHandles;
      _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[1]);

      _tidPage.ClickLMPfooterCloseButton();
      bool result = _tidPage.LicensePortalLogoClickableWait();
      _waitHelper.PowerNap("medium");
      _webDriverManager.WebDriver.Close();                              // close browser tab, switch back to original tab
      _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[0]);

      return result;
    }

    public DateTime CurrentDateTime()
    {
      DateTime now = DateTime.Now;
      return now;
    }
  }
}
