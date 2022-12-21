import { of, Subject } from 'rxjs';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffMeasureComponent } from './takeoff-measure.component';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';

describe('TakeoffMeasureComponent', () => {
  beforeEach(waitForAsync(() => {
    const mockTakeoffMeasureFacade = MockService(TakeoffMeasureFacade, {
      activeTakeoff$: of(),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [TakeoffMeasureComponent, MockComponent(DxNumberBoxComponent), MockDirective(ClearButtonDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffMeasureFacade, useFactory: () => mockTakeoffMeasureFacade },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should configure takeoffForm correctly', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    const spyAddControl = spyOn(component.takeoffForm, 'addControl');
    fixture.detectChanges();

    expect(spyAddControl).toHaveBeenCalledWith('takeoffMeasure', component.measureForm, { emitEvent: false });
  });

  describe('updateFormOnTakeoffChange()', () => {
    it('should update form controls with incoming takeoff values', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const takeoffSubject = new Subject<ActiveTakeoff>();
      mockTakeoffMeasureFacade.activeTakeoff$ = takeoffSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      takeoffSubject.next({ measureType: ItemMeasureType.Length, count: 1, length: 2 });

      expect(component.measureForm.controls.measureType.value).toEqual(ItemMeasureType.Length);
      expect(component.measureForm.controls.count.value).toEqual(1);
      expect(component.measureForm.controls.length.value).toEqual(2);
    });
  });

  it('should clear the count in state when onCountCleared() is fired', () => {
    const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
    const spyTakeoffCountCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffCountCleared');

    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    component.onCountCleared();

    expect(spyTakeoffCountCleared).toHaveBeenCalled();
  });

  it('should clear the length in state when onLengthCleared() is fired', () => {
    const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
    const spyTakeoffLengthCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffLengthCleared');

    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    component.onLengthCleared();

    expect(spyTakeoffLengthCleared).toHaveBeenCalled();
  });

  describe('validateCount()', () => {
    it('should reject null value when Count measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      const control = { value: null };
      const result = component.validateCount(control as any);

      expect(result).toEqual({ required: true });
    });

    it('should accept null value when Length measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      const control = { value: null };
      const result = component.validateCount(control as any);

      expect(result).toEqual(null);
    });

    it('should accept zero value when Count measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      const control = { value: 0 };
      const result = component.validateCount(control as any);

      expect(result).toEqual(null);
    });

    it('should accept non-zero value when Count measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      const control = { value: 123 };
      const result = component.validateCount(control as any);

      expect(result).toEqual(null);
    });
  });

  describe('validateLength()', () => {
    it('should reject null value when Length measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      const control = { value: null };
      const result = component.validateLength(control as any);

      expect(result).toEqual({ required: true });
    });

    it('should accept null value when Count measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      const control = { value: null };
      const result = component.validateLength(control as any);

      expect(result).toEqual(null);
    });

    it('should accept zero value when Length measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      const control = { value: 0 };
      const result = component.validateLength(control as any);

      expect(result).toEqual(null);
    });

    it('should accept non-zero value when Length measure type is selected', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      const control = { value: 123 };
      const result = component.validateLength(control as any);

      expect(result).toEqual(null);
    });
  });
});
