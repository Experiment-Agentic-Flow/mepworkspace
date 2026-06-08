export class AssemblyMemberItemSpecification {
  constructor(
    public variableName?: string, 
    public choiceCode?: number, 
    public choiceName?: string) {
  }

  static clone(from: AssemblyMemberItemSpecification): AssemblyMemberItemSpecification {
      const cloned = new AssemblyMemberItemSpecification();
      Object.assign(cloned, from);
      return cloned;
  }    

  clone(): AssemblyMemberItemSpecification {
      return AssemblyMemberItemSpecification.clone(this);
  }    
}