using System;

namespace ctui_e2e.TestData.AssemblyBuilder
{
  public class AssemblyBuilderData
  {
    public string assemblyName = "AssemblyNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string assemblyNameEdited = "AssemblyNameBDDEdited" + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
    public string itemName { get; set; }
    public string newQuantity { get; set; }
    public string catalogNumber { get; set; }
  }
}
