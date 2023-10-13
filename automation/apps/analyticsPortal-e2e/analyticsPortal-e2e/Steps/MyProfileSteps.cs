using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct ProfileData                                 // data structure for passing values used throughout all MyProfile processing
  {
    public string modalTitle;
    public string firstName;
    public string lastName;
    public string userName;
    public string email;
    public string userRole;
    public string companyName;
    public string affiliates;      //     public List<string> affiliates;
    public string jobTitle;
    public string phoneNumber;
  }

  [Binding]
  public class MyProfileSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private readonly ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private readonly UICommonPage _uiCommon;
    private readonly MyProfilePage _myProfile;
    private readonly MyProfileHelper _myProfileHelper;
    private ProfileData _profileData;
    private string testRole;

    public MyProfileSteps(WebDriverManager webDriverManager, ITestOutputHelper output, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      _output = output;
      _myProfile = new MyProfilePage(_webDriverManager);
      _uiCommon = new UICommonPage(_webDriverManager);
      _myProfileHelper = new MyProfileHelper(_webDriverManager, _output, _waitHelper);
      testRole = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }


    [When(@"User opens the (.*) modal")]
    public void WhenUserOpensTheMyProfileModal(string modalName)
    {
      _scenarioContext.Add("ModalName", modalName);
      _output.WriteLine(">>>  WHEN [ ] User role '{0}' opens the {1} modal", testRole, modalName);
      _waitHelper.PowerNap("large");            //  wait for GET AllChildren request to finish
      if (modalName == "Choose Customer")
      {
        _uiCommon.ClickChooseCustomer();
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      }
      else 
      {
        _uiCommon.ClickMyProfile();
      }
    }

    [When(@"User selects an Affiliate company")]
    public void WhenUserSelectsAnAffiliateCompany()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");
      _output.WriteLine(">>> WhenUserSelectsAnAffiliateCompany");

      _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      _myProfile.ClickChooseCompanyCancel();
    }

    [Then(@"Reports page displays reports for the selected company")]
    public void ThenReportsPageDisplaysReportsForTheSelectedCompany()
    {
      _output.WriteLine(">>>  THEN ReportsPageDisplaysReportsForSelectedCompany");
      _output.WriteLine("#>>>>> profile data.companyName= {0}, affiliates= {1} \n %%% email= {2} ", _profileData.companyName, _profileData.affiliates, _profileData.email);
    }


    [Then(@"Profile information for this User is displayed")]
    public void ThenProfileInformationForThisUserIsDisplayed()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");
      if (modalName == "Choose Customer")
      {
        _myProfile.ClickChooseCompanyCancel();
      }
      else
      {
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
        _myProfile.ClickMyProfileCancelButton();
      }


      _output.WriteLine("#>>>>> profile data.companyName= {0}, affiliates= {1}, \n %%% email= {2} ", _profileData.companyName, _profileData.affiliates, _profileData.email);
      _myProfileHelper.ValidateMyProfile(_profileData);
      _output.WriteLine(">>> THEN [ ] TheProfileInformationIsDisplayed()");
    }

    [When(@"User clicks Choose Customer button and selects an Affiliate company")]
    public void WhenUserClicksChooseCustomerButtonAndSelectsAnAffiliateCompany()
    {
      string modalName = _scenarioContext.Get<string>("ModalName");

      _output.WriteLine(">>> WHEN[ ]  UserClicksChooseCustomerbttnSelectsAffiliateCompany");
      _myProfile.ClickChooseCustomer();
      _profileData = _myProfileHelper.CaptureMyProfileData("Choose Customer", testRole);
      _myProfile.ClickChooseCompanyCancel();
      _myProfile.ClickMyProfileCancelButton();
    }


    [When(@"Update the user-editable fields and Save")]
    public void WhenUpdateTheUser_EditableFieldsAndSave()
    {
      _output.WriteLine(">>> WHEN[ ]  UpdateTheUserEditableFieldsAndSave");

      string modalName = _scenarioContext.Get<string>("ModalName");
      _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      _myProfile.ClickMyProfileCancelButton();
    }

    [Then(@"Updated information is displayed in MyProfile")]
    public void ThenUpdatedInformationIsDisplayedInMyProfile()
    {
      _output.WriteLine(">>> THEN[ ]  UpdatedInformationIsDisplayed");
      _output.WriteLine("#>>>>> profile data.companyName= {0}, email= {1} ", _profileData.companyName, _profileData.email);
    }

    [When(@"User makes changes and clicks Cancel/Close buttons")]
    public void WhenUserMakesChangesAndClicksCancelCloseButtons()
    {
      _output.WriteLine(">>> WHEN[ ] UserMakesChangesClicksCancelCloseButton");

      string modalName = _scenarioContext.Get<string>("ModalName");
      _profileData = _myProfileHelper.CaptureMyProfileData(modalName, testRole);
      _myProfile.ClickMyProfileCancelButton();
    }

    [Then(@"Verify no change to user-editable fields in MyProfile")]
    public void ThenVerifyNoChangeToUserEditableFieldsInMyProfile()
    {
      _output.WriteLine(">>> THEN[ ] VerifyNoChangeToMyProfile");
      _output.WriteLine("#>>>>> profile data.companyName= {0}, email= {1} ", _profileData.companyName, _profileData.email);
    }

  }
}
