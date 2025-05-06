using Newtonsoft.Json;
using System.Collections.Generic;
using System;
using System.IO;

namespace hcui_e2e.TestData.AssemblyLibrary
{
  public class AssemblyLibraryData
  {
    public int noOfAssemblies { get; set; }
    public string AssemblyDescription { get; set; }
    public string assemblyName { get; set; }
    public string assemblyNameEdited { get; set; }
    public string assemblyNameHCUI { get; set; }
    public string catalogNumber { get; set; }
    public string CreatedDate { get; set; }
    public string folderName { get; set; }
    public string folderNameEdited { get; set; }
    public string folderNameNotUnique { get; set; }
    public string folderNameTop { get; set; }
    public string folderUniqueName { get; set; }
    public string itemName { get; set; }
    public string itemType { get; set; }
    public string ModifiedDate { get; set; }
    public string newQuantity { get; set; }
    public string noAssemblyMessage { get; set; }
    public string noData { get; set; }
    public string noAssemblyMessage { get; set; }
    public int noOfAssemblies { get; set; }
    public string warningUniqueFolderName { get; set; }

    public static AssemblyLibraryData LoadFromJsonFile(string filePath, int index)
    {
      return JsonConvert.DeserializeObject<List<AssemblyLibraryData>>(File.ReadAllText(filePath))[index];
    }

    public AssemblyLibraryData()
    {
      assemblyName = "AssemblyNameBDDCreated" + "_" + DateTime.Now.ToString("yyyyMMdd");
      assemblyNameEdited = "AssemblyNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMdd");
      assemblyNameHCUI = "AssemblyNameHCUI";
      folderName = "FolderNameBDDAdd" + "_" + DateTime.Now.ToString("yyyyMMdd");
      folderNameEdited = "FolderNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMdd");
      folderNameTop = "FolderNameBDDAddTop" + "_" + DateTime.Now.ToString("yyyyMMdd");
      folderUniqueName = "FolderNameBDDUnique" + "_" + DateTime.Now.ToString("yyyyMMdd");
    }
  }
}
