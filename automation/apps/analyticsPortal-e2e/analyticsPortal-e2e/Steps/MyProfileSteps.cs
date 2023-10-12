using analyticsPortal_e2e.Helper;
using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  struct ProfileData                                 // data structure for passing values used throughout all MyProfile processing
  {
    public string modalTitle;
    public string firstName;
    public string lastName;
    public string email;
    public string userRole;
    public string companyName;
    public List<string> affiliates;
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

    public MyProfileSteps(WebDriverManager webDriverManager, ITestOutputHelper output, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      _output = output;
      _myProfile = new MyProfilePage(_webDriverManager);
      _uiCommon = new UICommonPage(_webDriverManager);
      _myProfileHelper = new MyProfileHelper(_webDriverManager, _output, _waitHelper);
    }


    [When(@"User opens the (.*) modal")]
    public void WhenUserOpensTheMyProfileModal(string modalName)
    {
      _scenarioContext.Add("ModalName", modalName);
      _output.WriteLine(">>>  WHEN [ ] User opens the {0} modal", modalName);
      if (modalName == "Choose Customer")
      {
        _uiCommon.ClickChooseCustomer();
        _waitHelper.PowerNap("large");
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName);
        _myProfile.ClickChooseCompanyCancel();
      }
      else 
      {
        _uiCommon.ClickMyProfile();
        _waitHelper.PowerNap("large");
        _profileData = _myProfileHelper.CaptureMyProfileData(modalName);
        _myProfile.ClickMyProfileCancelButton();
      }
      _waitHelper.PowerNap("large");
    }

    [When(@"User selects an Affiliate company")]
    public void WhenUserSelectsAnAffiliateCompany()
    {
      _output.WriteLine(">>> WhenUserSelectsAnAffiliateCompany");
    }

    [Then(@"Reports page displays reports for the selected company")]
    public void ThenReportsPageDisplaysReportsForTheSelectedCompany()
    {
      _output.WriteLine(">>>  THEN ReportsPageDisplaysReportsForSelectedCompany");
    }


    [Then(@"Profile information for this User is displayed")]
    public void ThenProfileInformationForThisUserIsDisplayed()
    {
      string abc = "";
      _myProfileHelper.ValidateMyProfile(_profileData);
      _output.WriteLine(">>> THEN [ ] TheProfileInformationIsDisplayed()");
    }

    [When(@"User clicks Choose Customer button and selects an Affiliate company")]
    public void WhenUserClicksChooseCustomerButtonAndSelectsAnAffiliateCompany()
    {
      _output.WriteLine(">>> WHEN[ ]  UserClicksChooseCustomerbttnSelectsAffiliateCompany");

    }


    [When(@"Update the user-editable fields and Save")]
    public void WhenUpdateTheUser_EditableFieldsAndSave()
    {
      _output.WriteLine(">>> WHEN[ ]  UpdateTheUserEditableFieldsAndSave");
    }

    [Then(@"Updated information is displayed in MyProfile")]
    public void ThenUpdatedInformationIsDisplayedInMyProfile()
    {
      _output.WriteLine(">>> THEN[ ]  UpdatedInformationIsDisplayed");
    }

    [When(@"User makes changes and clicks Cancel/Close buttons")]
    public void WhenUserMakesChangesAndClicksCancelCloseButtons()
    {
      _output.WriteLine(">>> WHEN[ ] UserMakesChangesClicksCancelCloseButton");
    }

    [Then(@"Verify no change to user-editable fields in MyProfile")]
    public void ThenVerifyNoChangeToUserEditableFieldsInMyProfile()
    {
      _output.WriteLine(">>> THEN[ ] VerifyNoChangeToMyProfile");
    }

  }
}
