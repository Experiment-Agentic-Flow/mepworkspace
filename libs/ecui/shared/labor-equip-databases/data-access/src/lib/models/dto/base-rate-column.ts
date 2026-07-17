export class BaseRateColumn {
  static constraints = { code: { minLength: 1, maxLength: 40 }, name: { minLength: 0, maxLength: 80 } };
  id: string;
  name: string;
}
