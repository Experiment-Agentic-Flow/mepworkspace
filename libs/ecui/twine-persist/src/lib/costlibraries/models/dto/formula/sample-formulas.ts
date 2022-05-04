import { Guid } from "guid-typescript";
import { Formula, FormulaMetaData } from "./formula";
import { Variable } from "./variable";
/*
Moved this stuff to the service

export class SampleFormulas {

  private static createVariable(name: string, unit: string, initialValue = 0): Variable {
    const variable = new Variable();
    
    variable.id = Guid.create().toString();
    variable.name = name;
    variable.unit = unit;
    variable.initialValue = initialValue;
    variable.minimum = 0;
    variable.minimum = 0;
    variable.note = "";
    variable.choices = [];
    //variable.variableType = 0;

    return variable;
  }

  private static createFormula(id: string, name: string, unit: string, definition: string, variables: Variable[]): Formula {
    const formula = new Formula();
    let order = 1;

    variables.forEach(v => v.order = order++);

    formula.id = id ?? Guid.create().toString();
    formula.name = name;
    formula.unit = unit;
    formula.formulaDefinition = definition;
    formula.variables = variables;
    formula.formulaMetaData = new FormulaMetaData();
    formula.formulaMetaData.variablesUsed = variables.map(v => v.name);
    return formula;
  }

  static getSampleFormulas(): Formula[] {
    const variables1: Variable[] = [
      SampleFormulas.createVariable("Footing Length", "ft"),
      SampleFormulas.createVariable("Footing Width", "in"),
      SampleFormulas.createVariable("Concrete Depth", "in"),
    ];

    const variables2: Variable[] = [
      SampleFormulas.createVariable("Concrete Wall Length", "ft"),
      SampleFormulas.createVariable("Concrete Wall Height", "ft"),
    ];

    const variables3: Variable[] = [
      SampleFormulas.createVariable("Concrete Slab Length", "ft"),
      SampleFormulas.createVariable("Concrete Slab Width", "ft"),
      SampleFormulas.createVariable("Concrete Slab Depth", "in"),
      SampleFormulas.createVariable("Area of Turn Down Edge", "sqft"),
      SampleFormulas.createVariable("Length of Turn Down Edge", "lnft"),
      SampleFormulas.createVariable("Number of Slabs", "count"),
    ];

    const variables4: Variable[] = [
      SampleFormulas.createVariable("Footing Length", "ft"),
      SampleFormulas.createVariable("Footing Width", "ft"),
      SampleFormulas.createVariable("Concrete Depth", "in"),
    ];

    const variables5: Variable[] = [
      SampleFormulas.createVariable("Column Side 1 Width", "in"),
      SampleFormulas.createVariable("Column Side 2 Width", "in"),
      SampleFormulas.createVariable("Column Height", "ft"),
    ];

    const variables6: Variable[] = [
      SampleFormulas.createVariable("Length", "ft"),
      SampleFormulas.createVariable("Depth", "ft"),
      SampleFormulas.createVariable("Width at Bottom", "ft"),
      SampleFormulas.createVariable("Sidewall Slope", ""),
    ];

    const variables7: Variable[] = [
      SampleFormulas.createVariable("Length", "ft"),
      SampleFormulas.createVariable("Width", "ft"),
    ];

    const variables8: Variable[] = [
      SampleFormulas.createVariable("Length", "ft"),
      SampleFormulas.createVariable("Height", "ft"),
    ];

    const variables9: Variable[] = [
      SampleFormulas.createVariable("Length of Run", "ft"),
      SampleFormulas.createVariable("Joist Spacing", "in"),
    ];

    const variables10: Variable[] = [
      SampleFormulas.createVariable("Rebar Size", ""),
      SampleFormulas.createVariable("Length", "ft"),
    ];
*/
/*
    const rebarDefX = "var poundsPerFoot = 0 <lb>;\r\n" + 
        "if (Rebar Size == 3)\r\n" + 
        "  poundsPerFoot = 0.376 <lb>;\r\n" + 
        "else if (Rebar Size == 4)\r\n" + 
        "  poundsPerFoot = 0.668 <lb>;\r\n" + 
        "else if (Rebar Size == 5)\r\n" + 
        "  poundsPerFoot = 1.043 <lb>;\r\n" + 
        "else if (Rebar Size == 6)\r\n" + 
        "  poundsPerFoot = 1.502 <lb>;\r\n" + 
        "else if (Rebar Size == 7)\r\n" + 
        "  poundsPerFoot = 2.044 <lb>;\r\n" + 
        "else if (Rebar Size == 8)\r\n" + 
        "  poundsPerFoot = 2.67  <lb>;\r\n" + 
        "else if (Rebar Size == 9)\r\n" + 
        "  poundsPerFoot = 3.4 <lb>;\r\n" + 
        "else if (Rebar Size == 10)\r\n" + 
        "  poundsPerFoot = 4.303 <lb>;\r\n" + 
        "else if (Rebar Size == 11)\r\n" + 
        "  poundsPerFoot = 5.313 <lb>;\r\n" + 
        "else if (Rebar Size == 14)\r\n" + 
        "  poundsPerFoot = 7.65 <lb>;\r\n" + 
        "else if (Rebar Size == 18)\r\n" + 
        "  poundsPerFoot = 13.6  <lb>;\r\n" + 
        
        "return Length * poundsPerFoot / 1 <ft>;";
*/
/*
    const rebarDef = "Length * " +
      "Select(Rebar Size, \r\n" + 
      "0,\r\n" +
      "0,\r\n" +
      "0.376, // size 3\r\n" +
      "0.668, // size 4\r\n" +
      "1.043, // size 5\r\n" +
      "1.502, // size 6\r\n" +
      "2.044, // size 7\r\n" +
      "2.67,  // size 8\r\n" +
      "3.4,   // size 9\r\n" +
      "4.303, // size 10\r\n" +
      "5.313, // size 11\r\n" +
      "0,\r\n" +
      "0,\r\n" +
      "7.65,  // size 14\r\n" +
      "0,\r\n" +
      "0,\r\n" +
      "0,\r\n" +
      "13.6)  // size 18\r\n" +
      " * <lb> / 1 <ft>";

      const formulas: Formula[] = [
      SampleFormulas.createFormula("e3ec7ce1-1952-410e-b485-dc0e3cb365ac", "Contact Area of Concrete Footing Forms", "sqft", "(2 * (Footing Length + Footing Width)) * Concrete Depth", variables1),
      SampleFormulas.createFormula("52d6e6ed-63c0-4556-8dce-434363a9f4e9", "Contact Area of Concrete Wall", "sqft", "(Concrete Wall Height * Concrete Wall Length) * 2", variables2),
      SampleFormulas.createFormula("dfc7d01d-3b19-4591-b0cd-55389c80c7ef", "Volume of Concrete Slab", "cuyd", "(Concrete Slab Length * Concrete Slab Width * (Concrete Slab Depth)) + (Area of Turn Down Edge * Length of Turn Down Edge) * Quantity (Number of Slabs)", variables3),
      SampleFormulas.createFormula("ff4e71fc-db16-498e-a957-8374471db0bb", "Volume of Concrete Footing", "cuyd", "Footing Length * Footing Width * Concrete Depth", variables4),
      SampleFormulas.createFormula("d5c713d2-2eaa-4bfc-a01e-067a9817f6b2", "Volume of Concrete Column", "cuyd", "(Column Side 1 Width * Column Side 2 Width) * Column Height", variables5),
      SampleFormulas.createFormula("cade8fb5-4a36-49aa-8d32-4f3f9c1768fb", "Volume of Trench", "cuyd", "Length * Depth * Width at Bottom + Length * Depth * Sidewall Slope * Depth", variables6),
      SampleFormulas.createFormula("5dfc8ee7-1890-4ed2-a9b6-4a9178542e72", "Area of Length x Width", "sqft", "Length * Width", variables7),
      SampleFormulas.createFormula("10e7b29c-2f56-4d8e-93a9-575b150c390b", "Area of Length x Height", "sqft", "Length * Height", variables8),
      SampleFormulas.createFormula("6353cc68-7cc4-4a77-aa2b-f49508d09b9c", "Count of Floor Joists", "count", "RoundUp (Length of Run / Quantity (Joist Spacing)) + 1", variables9),
      SampleFormulas.createFormula("f80e0143-ccc7-4e99-8969-cb0d72215999", "Weight of Rebar", "lb", rebarDef, variables10),
     
    ];
      
    return formulas;
  }
}
*/