using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;


namespace hcui_e2e.TestData.CustomItems
{
  public class ManualLaborCustomLibraryItem
  {
    public string CatalogNumber { get; set; }
    public string ItemDescription { get; set; }
    public string Size { get; set; }
    public string Material { get; set; }
    public string ItemType { get; set; }
    public string Manufacturer { get; set; }
    public string Price { get; set; }
    public string DiscountMultiplier { get; set; }
    public string NetPrice { get; set; }
    public string PriceUnit { get; set; }
    public string TrimbleLabor { get; set; }
    public string Labor2 { get; set; }
    public string Labor3 { get; set; }
    public string NECANormal { get; set; }
    public string NECADifficult { get; set; }
    public string NECAVeryDifficult { get; set; }
    public string LaborUnit { get; set; }
    public string MeasureType { get; set; }
    public string Source { get; set; }


    public static ManualLaborCustomLibraryItem LoadFromJsonFile(string filePath, int index)
    {
      {
        return JsonConvert.DeserializeObject<List<ManualLaborCustomLibraryItem>>(File.ReadAllText(filePath))[index];
      }

    }
  }
}
