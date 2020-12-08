import { FormGroup, FormBuilder } from "@angular/forms";
import { sizeValidator } from "./size-validator";


describe('SizeValidator', () => {
    it('should return null if all sizes are null', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: '',
            sizeTwo: '',
            sizeThree: ''
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeNull();
    });

    it('should return null if sizeOne is only non empty value', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: 'test',
            sizeTwo: '',
            sizeThree: ''
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeNull();
    });

    it('should return null if size one and size two are non empty values', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: 'test',
            sizeTwo: 'test2',
            sizeThree: ''
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeNull();
    });

    it('should return null if all sizes are non empty values', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: 'test',
            sizeTwo: 'test2',
            sizeThree: 'test3'
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeNull();
    });

    it('should return non-null if sizeTwo but no sizeOne', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: '',
            sizeTwo: 'test',
            sizeThree: ''
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeTruthy();
    });

    it('should return non-null if sizeThree but no sizeOne or sizeTwo', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: '',
            sizeTwo: '',
            sizeThree: 'test'
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeTruthy();
    });

    it('should return non-null if sizeThree and sizeTwo but no sizeOne', () => {
        const fb = new FormBuilder();
        const formGroup = fb.group({
            sizeOne: '',
            sizeTwo: 'test2',
            sizeThree: 'test3'
        })

        const subject = sizeValidator(formGroup);
        expect(subject).toBeTruthy();
    });

    it('should return non-null if sizeThree and sizeOne but no sizeTwo', () => {
      const fb = new FormBuilder();
      const formGroup = fb.group({
          sizeOne: 'test1',
          sizeTwo: '',
          sizeThree: 'test3'
      })

      const subject = sizeValidator(formGroup);
      expect(subject).toBeTruthy();
  });
});
