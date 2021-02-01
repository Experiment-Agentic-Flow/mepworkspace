import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CalibrateDrawingPaneComponent } from './calibrate-drawing-pane.component';

describe('CalibrateDrawingPaneComponent', () => {
  let component: CalibrateDrawingPaneComponent;
  let fixture: ComponentFixture<CalibrateDrawingPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CalibrateDrawingPaneComponent ]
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

  it('should set isPrimaryButtonDisabled to true is isInputRequired is true', () => {
    component.isInputRequired = true;
    component.isPrimaryButtonDisabled = false;

    component.ngOnInit();

    expect(component.isPrimaryButtonDisabled).toBeTruthy();
  });

  it('should leave isPrimaryButtonDisabled as false is isInputRequired is false', () => {
    component.isInputRequired = false;
    component.isPrimaryButtonDisabled = false;

    component.ngOnInit();

    expect(component.isPrimaryButtonDisabled).toBeFalsy();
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

  it('onInputChanged should set isPrimaryButtonDisabled to true if isInputRequired is true and $event.target.value.length is 0', () => {
    const event = {target: {value: {length: 0}}};
    component.isInputRequired = true;
    component.isPrimaryButtonDisabled = false;

    component.onInputChanged(event);
   
    expect(component.isPrimaryButtonDisabled).toBeTruthy();
  });

  it('onInputChanged should set isPrimaryButtonDisabled to false if isInputRequired is true and $event.target.value.length is not 0', () => {
    const event = {target: {value: {length: 1}}};
    component.isInputRequired = true;
    component.isPrimaryButtonDisabled = false;

    component.onInputChanged(event);
   
    expect(component.isPrimaryButtonDisabled).toBeFalsy();
  });

  it('onInputChanged should leave isPrimaryButtonDisabled as false if isInputRequired is false', () => {
    component.isInputRequired = false;
    component.isPrimaryButtonDisabled = false;

    component.onInputChanged(null);
   
    expect(component.isPrimaryButtonDisabled).toBeFalsy();
  });
});
