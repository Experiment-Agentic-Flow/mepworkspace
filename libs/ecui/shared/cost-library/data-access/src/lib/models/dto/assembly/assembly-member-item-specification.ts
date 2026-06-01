export class AssemblyMemberItemSpecification {
  variableName: string;
  choiceCode: number;
  choiceName: string;

  static clone(from: AssemblyMemberItemSpecification): AssemblyMemberItemSpecification {
      const cloned = new AssemblyMemberItemSpecification();
      Object.assign(cloned, from);
      return cloned;
  }    

  clone(): AssemblyMemberItemSpecification {
      return AssemblyMemberItemSpecification.clone(this);
  }    
}