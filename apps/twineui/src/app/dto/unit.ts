export class UnitsDto{
  static constraints = {
    unit:{
      minLength: 3,
      maxLength: 15
    },
    aliases: {
      minLength: 3,
      maxLength: 15
    },
    name:{
      minLength: 3,
      maxLength: 15
    }
  };

  id: string;
  unit: string;
  aliases: string;
  name:string;
  type: number;
  systemOrder: number;
}