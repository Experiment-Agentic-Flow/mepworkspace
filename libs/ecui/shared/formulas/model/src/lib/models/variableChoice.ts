export class VariableChoice {
  static constraints = {
    name: { maxLength: 300 },
    code: { maxLength: 15 }
  };

  order: number;
  constructor(
    public code = 0, 
    public name = "") {
  }
}
