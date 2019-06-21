import { of, BehaviorSubject } from 'rxjs';
import { NgModel } from '@angular/forms';
import { ElementRef } from '@angular/core';
import { UniqueDrawingNameValidatorDirective } from './unique-drawing-name.directive';

describe('UniqueDrawingNameValidatorDirective', () => {
  it('should create an instance', () => {
    const mockDrawingFacade = {};
    const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
    expect(subject).toBeTruthy();
  });

  describe('validate', () => {
    it('should pass validation if the current drawing name is the same as the original drawing name', () => {
      const mockDrawingFacade = {};
      const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
      //jasmine.createSpy(''
      subject.originalName = 'drawing-name';

      const emits = [];
      subject.validate(<any>{ value: 'drawing-name'}).subscribe(x => emits.push(x));

      expect(emits[0]).toBeNull();
    });

    it('should pass validation if the current drawing name does not already exist', () => {
      const mockDrawingFacade = <any>{ };
      mockDrawingFacade.allDrawings$ = of([{ name: 'drawing-a'}]);

      const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
      

      const emits = [];
      subject.validate(<any>{ value: 'drawing-b'}).subscribe(x => emits.push(x));

      expect(emits[0]).toBeNull();
    });

    it('should fail validation if the current drawing name already exists', () => {
      const mockDrawingFacade = <any>{ };
      mockDrawingFacade.allDrawings$ = of([{ name: 'drawing-a'}]);

      const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
      const emits = [];
      subject.validate(<any>{ value: 'drawing-a'}).subscribe(x => emits.push(x));

      expect(emits[0]).toEqual({ uniqueName: true });
    });

    it('should complete the stream', () => {
      const source = new BehaviorSubject([{ name: 'drawing-a'}]);
      const mockDrawingFacade = <any>{ };
      mockDrawingFacade.allDrawings$ = source.asObservable();

      const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
      expect(subject.validate(<any>{ value: 'drawing-a'}).subscribe().closed).toBeTruthy()
    });
  });
});