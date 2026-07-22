export class CrewMember {
  static constraints = { name: { minLength: 1, maxLength: 40 } };
  tradeId: string;
  quantity: number;
}
