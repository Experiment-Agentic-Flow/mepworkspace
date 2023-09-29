using Newtonsoft.Json.Converters;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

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
