import { AssemblyMemberItemSpecification } from "./assembly-member-item-specification";

describe('AssemblyMemberItemSpecification', () => {
  let subject: AssemblyMemberItemSpecification;

  beforeEach(() => {
    subject = new AssemblyMemberItemSpecification();
  });

  describe('constructor', () => {
    it('should construct with undefined properties when no args provided', () => {
      expect(subject.variableName).toBeUndefined();
      expect(subject.choiceName).toBeUndefined();
      expect(subject.choiceCode).toBeUndefined();
    });

    it('should construct and populate all fields when args is provided', () => {
      subject = new AssemblyMemberItemSpecification("varname1", 123, "choicename1");
      expect(subject.variableName).toEqual("varname1");
      expect(subject.choiceCode).toEqual(123);
      expect(subject.choiceName).toEqual("choicename1");
    });
  });
  
  describe('clone', () => {
    it('should clone', () => {
    
      subject.variableName = 'vname1';
      subject.choiceCode = 1;
      subject.choiceName = 'code1';
  
      let cloned = subject.clone();
      
      expect(cloned.variableName).toEqual(subject.variableName);
      expect(cloned.choiceCode).toEqual(subject.choiceCode);
      expect(cloned.choiceName).toEqual(subject.choiceName);
    });  
  });  
});  