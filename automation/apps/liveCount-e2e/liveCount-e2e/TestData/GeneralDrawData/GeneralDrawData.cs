
namespace liveCount_e2e.TestData.GeneralDrawData
{
  internal class GeneralDrawData
  {
    public string Layer { get; set; }
    public string Style { get; set; }
    public string UserName { get; set; }
    public string FillColor { get; set; }
    public string OutlineColor { get; set; }
    public string LineColor { get; set; }
    public string LineStyle { get; set; }
    public string StrokeWidth { get; set; }
    public string Transparency { get; set; }

    public static GeneralDrawData GetAnnotationPropertiesDefault()
    {
      {
        var defaultData = GetAnnotationPropertiesGeneralDefaultCustom();
        defaultData.Layer = "Default";
        defaultData.Style = "Default";
        defaultData.FillColor = "#084a91";
        defaultData.OutlineColor = "#084a91";
        defaultData.LineColor = "#084a91";
        defaultData.LineStyle = "Solid";
        defaultData.StrokeWidth = "3";
        defaultData.Transparency = "0%";
        return defaultData;
      };
    }

    public static GeneralDrawData GetAnnotationPropertiesCustom()
    {
      {
        var customData = GetAnnotationPropertiesGeneralDefaultCustom();
        customData.Layer = "LCN Auto Layer";
        customData.Style = "_LCN AUTO STYLE";
        customData.FillColor = "#0000ff";
        customData.OutlineColor = "#ff9900";
        customData.LineColor = "#ff0000";
        customData.LineStyle = "Dashed";
        customData.StrokeWidth = "10";
        customData.Transparency = "20%";
        return customData;
      };
    }

    public static GeneralDrawData GetAnnotationPropertiesGeneralDefaultCustom()
    {
      return new GeneralDrawData
      {
        UserName = "lcselenium@trimbleautomation.com trimbleautomation.com",
      };
    }
  }
}

