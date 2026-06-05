export class CssStyleOverride {
  private static cellStyleTextMap = {
    backgroundColor: "background-color",
    color: "color",
    fontStyle: "font-style",
    fontWeight: "font-weight",
    textIndent: "text-indent",
    textAlign: "text-align",
    border: "border",
    borderLeftWidth: "border-left-width"
  };

  // These are the only style props we are concerned with, add more if you need them - must be same property names as CSSStyleDeclaration
  // You *must* add an initial value in the static class initialValues() below
  backgroundColor: string
  color: string
  fontStyle: string;
  fontWeight: string;
  textIndent: string;
  textAlign: string;
  borderLeftWidth: string;
  border: string;

  static initialValues(): CssStyleOverride {
    const values = new CssStyleOverride();

    values.backgroundColor = "";
    values.color = "";
    values.fontStyle = "";
    values.fontWeight = "";
    values.textIndent = "0px";
    values.border = "";
    values.borderLeftWidth = "";
    values.textAlign = "left";

    return values;
  }

  static cssPropNameToStyleName(prop: string): string {
    let cssName = CssStyleOverride.cellStyleTextMap[prop];
    if ( ! cssName) {
      cssName = prop.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
      CssStyleOverride.cellStyleTextMap[prop] = cssName;
    }

    return cssName;
  }

}
