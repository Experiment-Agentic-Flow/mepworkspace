using analyticsPortal_e2e.Pages;
using iText.Kernel.Pdf;
using iText.Kernel.Pdf.Canvas.Parser;
using iText.Kernel.Pdf.Canvas.Parser.Listener;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Xunit;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class ModusPageHelper
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private readonly UICommonPage _uICommonPage;
    private readonly PublicHomePage _publicHomePage;
    private readonly HomePage _homePage;
    private readonly ReportsPage _reportsPage;
    private readonly ContactsPage _contactsPage;
    private readonly AlertsPage _alertsPage;
    private readonly HelpPage _helpPage;
    private readonly TidPage _tidPage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;

    public ModusPageHelper(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _uICommonPage = new UICommonPage(_webDriverManager);
      _publicHomePage = new PublicHomePage(_webDriverManager);
      _homePage = new HomePage(_webDriverManager);
      _reportsPage = new ReportsPage(_webDriverManager);
      _contactsPage = new ContactsPage(_webDriverManager);
      _alertsPage = new AlertsPage(_webDriverManager);
      _helpPage = new HelpPage(_webDriverManager);
      _tidPage = new TidPage(_webDriverManager);
      _output = output;
      _dataHelper = new DataHelper(output);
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
      bool modal = _helpPage.ContactInformationModalisDisplayed();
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

      //check that correct PDF file opened
      List<string> pdfData = _dataHelper.GetHelpPDFdata(pdfTitle);       // read in expected results from test data (JSON file)
      string pdfUrl = _webDriverManager.WebDriver.Url;
      string pdftext = ExtractTextFromPDF(@pdfUrl);
      numPages = ExtractPageCountFromPDF(@pdfUrl);

      if (!string.IsNullOrEmpty(pdftext))
      {
        hasExpectedText = pdftext.Contains(pdfData[0]);                 // check expected text in PDF
        hasExpectedPageCount = Int32.Parse(pdfData[1]) == numPages;     // check expected number of pages in PDF
      }

      _waitHelper.PowerNap("large");
      _webDriverManager.WebDriver.Close();                              //close browser tab, switch back to original tab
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

  }
}
