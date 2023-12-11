import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { GeneralPropertiesComponent } from './general-properties.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { UiStandard } from '@hcworkspace/shared/hvac/standards/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('GeneralPropertiesComponent', () => {
  let component: GeneralPropertiesComponent;
  let fixture: ComponentFixture<GeneralPropertiesComponent>;
  let hvacFacade: HvacStandardsFacade;

  beforeEach(
    waitForAsync(() => {
      //TODO:Fix
     // hvacFacade = MockService(HvacStandardsFacade);
      //jest.spyOnAllFunctions(hvacFacade);
      hvacFacade.selectedStandardId$ = new Observable<string>();
      hvacFacade.standards$ = new Observable<UiStandard[]>();

      TestBed.configureTestingModule({
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: HvacStandardsFacade, useValue: hvacFacade },
        ],
        imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule, GeneralPropertiesComponent, MepSpinnerDirectiveStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralPropertiesComponent);
    component = fixture.componentInstance;
    jest.spyOn(hvacFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation(() => { });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it(`should set the component's standards if standards are valid`, () => {
      const standardId = 'Standard Id';
      const standardName = 'Standard Name';
      const pressureClasses = [{ name: 'pressureClass', id: 'pressureClassId' }];
      const standards: UiStandard[] = [{ id: standardId, name: standardName, pressureClasses: pressureClasses }];
      const standardsSubject$ = new BehaviorSubject(null);
      hvacFacade.selectedStandardId$ = of(standardId);
      hvacFacade.standards$ = standardsSubject$;
      component.standards = null;

      component.ngOnInit();

      standardsSubject$.next(standards);

      expect(component.standards).not.toBeNull();
      expect(component.standards).toEqual(standards);
    });
  });

});
