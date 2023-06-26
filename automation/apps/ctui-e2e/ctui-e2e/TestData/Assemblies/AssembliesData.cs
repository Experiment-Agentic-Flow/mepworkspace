using System;

namespace ctui_e2e.TestData.AssembliesData
{
  public class AssembliesData
  {
    public string folderName = "FolderNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string folderNameEdited = "FolderNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string folderUniqueName = "FolderNameBDDUnique" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string noData { get; set; }
    public string noAssemblyMessage { get; set; }
    public int noOfAssemblies { get; set; }
    public string warningUniqueFolderName { get; set; }
    public string folderNameNotUnique { get; set; }
  }
}
