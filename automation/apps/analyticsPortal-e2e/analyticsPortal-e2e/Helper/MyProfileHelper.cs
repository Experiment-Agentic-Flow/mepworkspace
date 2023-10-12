using analyticsPortal_e2e.Pages;
using analyticsPortal_e2e.Steps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class MyProfileHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly MyProfilePage _myProfilePage;
    private ITestOutputHelper _output;
    private readonly DataHelper _dataHelper;
    private WaitHelper _waitHelper;

    public MyProfileHelper(WebDriverManager webDriverManager, ITestOutputHelper output, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _myProfilePage = new MyProfilePage(_webDriverManager);
      _dataHelper = new DataHelper(output);
      _waitHelper = waitHelper;
      _output = output;
    }

    public ProfileData CaptureMyProfileData(string modalName)   // populate ProfileData struct from text and data-values captured from the modal
    {                 
      if (modalName == "Choose Customer")
      {
        ProfileData capturedData = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          companyName = ""
          //capturedData.affiliates = new List<string>;
        };
        return capturedData;
      }
      else 
      {
        ProfileData capturedData2 = new ProfileData
        {
          modalTitle = _myProfilePage.CaptureModalTitle(),
          firstName = "",
          lastName = "",
          email = "",
          userRole = "",
          companyName = ""
        };
        return capturedData2;
      }
    }

    public IDictionary<string, bool> ValidateMyProfile(ProfileData myProfileData)
    {
      bool summaryStatsResult = true;
      bool gridResult = true;
      int numberBlankValuesSummaryStats = 0;


      IDictionary<string, bool> validationDict = new Dictionary<string, bool>();
      return validationDict;

    }
  }
}
