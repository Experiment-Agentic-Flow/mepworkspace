${
// https://frhagn.github.io/Typewriter/index.html

    using Typewriter.Extensions.Types;
    using System.Text.RegularExpressions;
    using System.Diagnostics;
    using System.Runtime.InteropServices;

    // Uncomment the constructor to change template settings.
    Template(Settings settings)
    {
        settings.IncludeProject("Trimble.Twine.Estimating.DomainModel");
        settings.OutputExtension = ".ts";
    }

    string DtoNameClass(Class c)
    {
        return $"{c.Name}Dto";
    }

    string DtoNameType(Type t)
    {
        if(t.IsPrimitive || t.IsEnum || t.name.StartsWith("any"))
            return t.Name;

        return $"{t.ClassName()}Dto{(t.IsEnumerable ? "[]" : "")}";
    }

    string DtoNameForImport(Type t)
    {
        if(t.IsEnum)
            return t.ClassName();

        return $"{t.ClassName()}Dto";
    }

	bool IsPropertyIncluded(Property p)
    {
        return !(p.Attributes.Any(a => String.Equals(a.name, "JsonIgnore", StringComparison.OrdinalIgnoreCase)) || p.name == "typeId");
    }

    string GetTypeIdValue(Class t)
    {
        var guidAttribute = t.Attributes.FirstOrDefault(a => a.Name == "Guid");
        var value = guidAttribute != null
            ? guidAttribute.Value
            : "MissingGuidAttribute";

        return $"\"{value}\"";
    }

    string Imports(Class c) => c.Properties
                                .Where(p=> IsPropertyIncluded(p) && ((!p.Type.IsPrimitive && !p.Type.name.StartsWith("any")) || p.Type.IsEnum) && p.Type.ClassName() != c.Name)
                                .Select(p=> $"import {{ {DtoNameForImport(p.Type)} }} from './{p.Type.ClassName()}';")
                                .Distinct()
                                .Aggregate("", (all,import) => $"{all}{import}\r\n")
                                .TrimStart();

    IEnumerable<Property> GetPropertiesFromEntireInheritanceHierarchy(Class c)
    {
        var properties = new List<Property>();
        AddProperties(c, properties);

        return properties.Distinct();
    }

    void AddProperties(Class c, List<Property> properties)
    {
        if(c.BaseClass != null)
            AddProperties(c.BaseClass, properties);

        properties.AddRange(c.Properties.Where(p => !p.IsAbstract));
    }
}

$Classes([TsIncludeClass])[$Imports
export class $DtoNameClass {       

    $NestedClasses[        
    static readonly $name = {
        $Constants[    
        $name: "$Value",]
    }]

    static typeId: string = $GetTypeIdValue;
    $GetPropertiesFromEntireInheritanceHierarchy($IsPropertyIncluded)[
    $name?: $Type[$DtoNameType];]
}]

$Enums([TsIncludeEnum])[
export enum $Name {
    $Values[
    $Name = $Value][,]
}]
