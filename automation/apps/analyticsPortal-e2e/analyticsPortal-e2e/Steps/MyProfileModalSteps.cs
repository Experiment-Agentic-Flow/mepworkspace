using analyticsPortal_e2e.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Steps
{
  [Binding]
  public class MyProfileModalSteps
  {
    private readonly ITestOutputHelper _output;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private readonly MyProfilePage _myProfile;

    public MyProfileModalSteps(WebDriverManager webDriverManager, ITestOutputHelper output)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _output = output;
      _myProfile = new MyProfilePage(_webDriverManager);

    }


    [When(@"User opens the MyProfile modal")]
    public void WhenUserOpensTheMyProfileModal()
    {
      _myProfile.ClickChooseCustomer();
      string abc = _myProfile.CaptureMyProfileCompanyName();
      _waitHelper.PowerNap("large");
      _output.WriteLine(">>> The company name is:  " + abc);
      _myProfile.ClickMyProfileCancel();
    }

    [Then(@"Profile information for this User is displayed")]
    public void ThenProfileInformationForThisUserIsDisplayed()
    {
      _output.WriteLine(">>> All done");
    }

    //[When(@"Update the user-editable fields and Save")]
    //public void WhenUpdateTheUser_EditableFieldsAndSave()
    //{
    //  throw new PendingStepException();
    //}

    //[Then(@"Updated information is displayed in MyProfile")]
    //public void ThenUpdatedInformationIsDisplayedInMyProfile()
    //{
    //  throw new PendingStepException();
    //}
  }
}
