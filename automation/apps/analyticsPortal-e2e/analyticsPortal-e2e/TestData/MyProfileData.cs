using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class MyProfileData
  {
    public List<string> Manufacturer { get; set; }
    public List<string> ManufacturerBasic { get; set; }
    public List<string> Contractor { get; set; }
    public List<string> Internaluser { get; set; }
  }

  partial class MyProfileDataRoot
  {
    public MyProfileData ChooseCustomer { get; set; }
    public MyProfileData MyProfile { get; set; }
  }
}
