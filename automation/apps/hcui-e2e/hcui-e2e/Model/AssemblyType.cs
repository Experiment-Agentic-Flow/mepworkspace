using Newtonsoft.Json.Converters;
using System.Runtime.Serialization;
using System.Text.Json.Serialization;

[JsonConverter(typeof(StringEnumConverter))]
public enum AssemblyType
{
  [EnumMember(Value = "C")]
  Count,

  [EnumMember(Value = "L")]
  Length,

  [EnumMember(Value = "LnC")]
  LengthAndCount
}
