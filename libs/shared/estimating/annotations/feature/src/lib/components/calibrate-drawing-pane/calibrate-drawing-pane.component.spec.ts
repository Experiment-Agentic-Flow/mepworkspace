import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';

import { CalibrateDrawingPaneComponent } from './calibrate-drawing-pane.component';

describe('CalibrateDrawingPaneComponent', () => {
  let component: CalibrateDrawingPaneComponent;
  let fixture: ComponentFixture<CalibrateDrawingPaneComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(DxPopupModule)],
      declarations: [CalibrateDrawingPaneComponent],
      providers: [FormBuilder],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalibrateDrawingPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set isPrimaryButtonDisabled to true is isInputRequired is true and disablePrimaryButton is false', () => {
      component.isInputRequired = true;
      component.isSubmitDisabled = false;
      component.disableSubmit = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should set isPrimaryButtonDisabled to true is isInputRequired is false and disablePrimaryButton is true', () => {
      component.isInputRequired = false;
      component.disableSubmit = true;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should set isPrimaryButtonDisabled to true is isInputRequired is true and disablePrimaryButton is true', () => {
      component.isInputRequired = true;
      component.disableSubmit = true;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should leave isPrimaryButtonDisabled as false is isInputRequired is false and disablePrimaryButton is false', () => {
      component.isInputRequired = false;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeFalsy();
    });
  });

  it('get paneInput should return undefined if paneInput does not exist', () => {
    component.paneForm = formBuilder.group({});

    const paneInput = component.paneInput;

    expect(paneInput).toBeUndefined();
  });

  it('cancel should emit onCancel', () => {
    const secondarySpy = jest.spyOn(component.onCancel, 'emit');
    component.cancel(null);
    expect(secondarySpy).toHaveBeenCalledWith(null);
  });

  it('submit should emit onSubmit', () => {
    const primarySpy = jest.spyOn(component.onSubmit, 'emit');
    component.submit(null);
    expect(primarySpy).toHaveBeenCalledWith(null);
  });

  describe('onInputReset', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        component.isInputRequired = true;
        component.disableSubmit = false;
        component.isSubmitDisabled = false;
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is truthy', () => {
        component.paneInputAsNumber = 0;
        component.paneInput.setErrors({});

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to false if paneInputAsNumber is 1 and errors is falsy', () => {
        component.paneInputAsNumber = 1;

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeFalsy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is falsy', () => {
        component.paneInputAsNumber = 0;

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 1 and errors is truthy', () => {
        component.paneInputAsNumber = 1;
        component.paneInput.setErrors({});

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });
    });

    it('onInputReset should leave isPrimaryButtonDisabled as false if isInputRequired is false, paneInputAsNumber is 0 and errors is falsy', () => {
      component.paneInputAsNumber = 1;
      component.isInputRequired = false;
      component.isSubmitDisabled = false;

      component.onInputReset();

      expect(component.isSubmitDisabled).toBeFalsy();
    });
  });

  describe('onInputChanged', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        component.isInputRequired = true;
        component.disableSubmit = false;
        component.isSubmitDisabled = false;
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is true', () => {
        const event = { target: { value: { length: 0 }, validity: { valid: true } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to false if event length is not 0 and valid is true', () => {
        const event = { target: { value: { length: 1 }, validity: { valid: true } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeFalsy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is false', () => {
        const event = { target: { value: { length: 0 }, validity: { valid: false } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is not 0 and valid is false', () => {
        const event = { target: { value: { length: 1 }, validity: { valid: false } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });
    });

    it('onInputChanged should leave isPrimaryButtonDisabled as false if isInputRequired is false and valid is true', () => {
      const event = { target: { validity: { valid: true } } };
      component.isInputRequired = false;
      component.isSubmitDisabled = false;

      component.onInputChanged(event);

      expect(component.isSubmitDisabled).toBeFalsy();
    });
  });

  describe('clearPaneInput', () => {
    it('should call paneForm.reset', () => {
      const resetSpy = jest.spyOn(component.paneForm, 'reset');
      jest.spyOn(component.inputChanged, 'emit');
      jest.spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should call inputChanged.emit', () => {
      jest.spyOn(component.paneForm, 'reset');
      const emitSpy = jest.spyOn(component.inputChanged, 'emit');
      jest.spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should call onInputReset', () => {
      jest.spyOn(component.paneForm, 'reset');
      jest.spyOn(component.inputChanged, 'emit');
      const inputResetSpy = jest.spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(inputResetSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should set isSubmitDisabled if isInputRequired is true and disableSubmit is false', () => {
      component.isInputRequired = true;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(true);
    });

    it('should not set isSubmitDisabled if isInputRequired is false and disableSubmit is false', () => {
      component.isInputRequired = false;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(false);
    });

    it('should set isSubmitDisabled if isInputRequired is true and disableSubmit is false and there are errors', () => {
      component.isInputRequired = true;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;
      component.paneInput.setValue(1);
      component.paneInput.setErrors({});

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(true);
    });
    
  });
});
