import { BehaviorSubject, of } from 'rxjs';
import { UniqueItemNameDirective } from './unique-item-name.directive';

describe('UniqueItemNameDirective', () => {
  it('should create an instance', () => {
    const subject = new UniqueItemNameDirective();
    expect(subject).toBeTruthy();
  });

  describe('validate', () => {
    it('should pass validation if the current item name is falsy', () => {
      const subject = new UniqueItemNameDirective();
      subject.originalItemName = 'item-name';
      const emits = [];
      subject.validate(<any>{ value: null }).subscribe((x) => emits.push(x));
      expect(emits[0]).toBeNull();
    });

    it('should pass validation if the current item name is the same as the original item name', () => {
      const subject = new UniqueItemNameDirective();
      subject.originalItemName = 'item-name';
      const emits = [];
      subject.validate(<any>{ value: 'item-name' }).subscribe((x) => emits.push(x));
      expect(emits[0]).toBeNull();
    });

    it('should fail validation if the current item name is the same as the original item name and we do not ignore original name', () => {
      const subject = new UniqueItemNameDirective();
      const mockSourceList = of([{ name: 'item-name' }]);
      subject.sourceList$ = mockSourceList;
      subject.originalItemName = 'item-name';
      subject.ignoreInitialName = true;
      const emits = [];
      subject.validate(<any>{ value: 'item-name' }).subscribe((x) => emits.push(x));
      expect(emits[0]).toEqual({ duplicateName: true });
    });

    it('should fail validation if the current item name already exists', () => {
      const mockSourceList = of([{ name: 'item1' }]);
      const subject = new UniqueItemNameDirective();
      subject.sourceList$ = mockSourceList;
      const emits = [];
      subject.sourceField = 'name';
      subject.validate(<any>{ value: 'item1' }).subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual({ duplicateName: true });
    });

    it('should pass validation if the current item name does not already exist', () => {
      const mockSourceList = of([{ name: 'item1' }]);
      const subject = new UniqueItemNameDirective();
      subject.sourceList$ = mockSourceList;
      subject.sourceField = 'name';
      const emits = [];
      subject.validate(<any>{ value: 'another-item' }).subscribe((x) => emits.push(x));

      expect(emits[0]).toBeNull();
    });

    it('should complete the stream', () => {
      const source = new BehaviorSubject([{ name: 'item name' }]);
      const sourceList$ = source.asObservable();
      const subject = new UniqueItemNameDirective();
      subject.sourceList$ = sourceList$;
      subject.sourceField = 'name';
      expect(subject.validate(<any>{ value: 'item name' }).subscribe().closed).toBeTruthy();
    });
  });
});
