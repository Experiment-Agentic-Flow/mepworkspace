import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';

import { CalibrateDrawingPaneComponent } from './calibrate-drawing-pane.component';

describe('CalibrateDrawingPaneComponent', () => {
  let component: CalibrateDrawingPaneComponent;
  let fixture: ComponentFixture<CalibrateDrawingPaneComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CalibrateDrawingPaneComponent ],
      providers: [FormBuilder]
    })
    .compileComponents();
  }));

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
      component.isPrimaryButtonDisabled = false;
      component.disablePrimaryButton = false;
  
      component.ngOnInit();
  
      expect(component.isPrimaryButtonDisabled).toBeTruthy();
    });
  
    it('should set isPrimaryButtonDisabled to true is isInputRequired is false and disablePrimaryButton is true', () => {
      component.isInputRequired = false;
      component.disablePrimaryButton = true;
      component.isPrimaryButtonDisabled = false;
  
      component.ngOnInit();
  
      expect(component.isPrimaryButtonDisabled).toBeTruthy();
    });
  
    it('should set isPrimaryButtonDisabled to true is isInputRequired is true and disablePrimaryButton is true', () => {
      component.isInputRequired = true;
      component.disablePrimaryButton = true;
      component.isPrimaryButtonDisabled = false;
  
      component.ngOnInit();
  
      expect(component.isPrimaryButtonDisabled).toBeTruthy();
    });
  
    it('should leave isPrimaryButtonDisabled as false is isInputRequired is false and disablePrimaryButton is false', () => {
      component.isInputRequired = false;
      component.disablePrimaryButton = false;
      component.isPrimaryButtonDisabled = false;
  
      component.ngOnInit();
  
      expect(component.isPrimaryButtonDisabled).toBeFalsy();
    });
  });

  it('get paneInput should return undefined if paneInput does not exist', () => {
    component.paneForm = formBuilder.group({});

    const paneInput = component.paneInput;

    expect(paneInput).toBeUndefined();
  });

  it('onSecondaryButtonClicked should emit secondaryButtonClicked', () => {
    const secondarySpy = spyOn(component.secondaryButtonClicked, 'emit');
    component.onSecondaryButtonClicked(null);
   
    expect(secondarySpy).toHaveBeenCalledWith(null);
  });

  it('onPrimaryButtonClicked should emit primaryButtonClicked', () => {
    const primarySpy = spyOn(component.primaryButtonClicked, 'emit');
    component.onPrimaryButtonClicked(null);
   
    expect(primarySpy).toHaveBeenCalledWith(null);
  });

  describe('onInputReset', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        component.isInputRequired = true;
        component.disablePrimaryButton = false;
        component.isPrimaryButtonDisabled = false;
      });
  
      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is truthy', () => {
        component.paneInputAsNumber = 0;
        component.paneInput.setErrors({});
    
        component.onInputReset();
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    
      it('onInputReset should set isPrimaryButtonDisabled to false if paneInputAsNumber is 1 and errors is falsy', () => {
        component.paneInputAsNumber = 1;
    
        component.onInputReset();
       
        expect(component.isPrimaryButtonDisabled).toBeFalsy();
      });
  
      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is falsy', () => {
        component.paneInputAsNumber = 0;
    
        component.onInputReset();
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    
      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 1 and errors is truthy', () => {
        component.paneInputAsNumber = 1;
        component.paneInput.setErrors({});
    
        component.onInputReset();
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    });
  
    it('onInputReset should leave isPrimaryButtonDisabled as false if isInputRequired is false, paneInputAsNumber is 0 and errors is falsy', () => {
      component.paneInputAsNumber = 1;
      component.isInputRequired = false;
      component.isPrimaryButtonDisabled = false;
  
      component.onInputReset();
     
      expect(component.isPrimaryButtonDisabled).toBeFalsy();
    });
  });

  describe('onInputChanged', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        component.isInputRequired = true;
        component.disablePrimaryButton = false;
        component.isPrimaryButtonDisabled = false;
      });
  
      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is true', () => {
        const event = {target: {value: {length: 0}, validity: {valid: true}}};
    
        component.onInputChanged(event);
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    
      it('onInputChanged should set isPrimaryButtonDisabled to false if event length is not 0 and valid is true', () => {
        const event = {target: {value: {length: 1}, validity: {valid: true}}};
    
        component.onInputChanged(event);
       
        expect(component.isPrimaryButtonDisabled).toBeFalsy();
      });
  
      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is false', () => {
        const event = {target: {value: {length: 0}, validity: {valid: false}}};
    
        component.onInputChanged(event);
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    
      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is not 0 and valid is false', () => {
        const event = {target: {value: {length: 1}, validity: {valid: false}}};
    
        component.onInputChanged(event);
       
        expect(component.isPrimaryButtonDisabled).toBeTruthy();
      });
    });
  
    it('onInputChanged should leave isPrimaryButtonDisabled as false if isInputRequired is false and valid is true', () => {
      const event = {target: {validity: {valid: true}}};
      component.isInputRequired = false;
      component.isPrimaryButtonDisabled = false;
  
      component.onInputChanged(event);
     
      expect(component.isPrimaryButtonDisabled).toBeFalsy();
    });
  });

  describe('clearPaneInput', () => {
    it('should call paneForm.reset', () => {
      const resetSpy = spyOn(component.paneForm, 'reset');
      spyOn(component.inputChanged, 'emit');
      spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should call inputChanged.emit', () => {
      spyOn(component.paneForm, 'reset');
      const emitSpy = spyOn(component.inputChanged, 'emit');
      spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should call onInputReset', () => {
      spyOn(component.paneForm, 'reset');
      spyOn(component.inputChanged, 'emit');
      const inputResetSpy = spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(inputResetSpy).toHaveBeenCalled();
    });
  });
  
});
