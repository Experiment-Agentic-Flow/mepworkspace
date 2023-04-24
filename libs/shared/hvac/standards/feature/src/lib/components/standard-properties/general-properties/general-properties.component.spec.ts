import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { GeneralPropertiesComponent } from './general-properties.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { Standard, Metal, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';

@Directive({ selector: '[mepSpinner]' })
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
      hvacFacade = MockService(HvacStandardsFacade);
      spyOnAllFunctions(hvacFacade);
      hvacFacade.selectedStandardId$ = new Observable<string>();
      hvacFacade.standards$ = new Observable<Standard[]>();
      hvacFacade.metals$ = new Observable<Metal[]>();

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule],
        declarations: [GeneralPropertiesComponent, MepSpinnerDirectiveStub],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: HvacStandardsFacade, useValue: hvacFacade },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();

      fixture = TestBed.createComponent(GeneralPropertiesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set isSpinnerVisible to true if selectedStandardId is valid', () => {
      hvacFacade.selectedStandardId$ = of('standardId');
      component.isSpinnerVisible = false;

      component.ngOnInit();

      expect(component.isSpinnerVisible).toBeTrue();
    });

    it('should not set isSpinnerVisible to true if selectedStandardId is invalid', () => {
      hvacFacade.selectedStandardId$ = of(undefined);
      component.isSpinnerVisible = false;

      component.ngOnInit();

      expect(component.isSpinnerVisible).toBeFalse();
    });

    it('should set isSpinnerVisible to false if standards and metals are valid', () => {
      const standardId = 'Standard Id';
      const standardName = 'Standard Name';
      const metalId = 'Metal Id';
      const metalName = 'Metal Name';
      const pressureClasses = [{name: 'pressureClass'}];
      const standards: Standard[] = [{ standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];
      const metals: Metal[] = [{ metalId, name: metalName }];
      const standardsSubject$ = new BehaviorSubject(null);
      hvacFacade.selectedStandardId$ = of(standardId);
      hvacFacade.standards$ = standardsSubject$;
      hvacFacade.metals$ = of(metals);

      component.ngOnInit();

      expect(component.isSpinnerVisible).toBeTrue();

      standardsSubject$.next(standards);

      expect(component.isSpinnerVisible).toBeFalse();
    });
  });

  describe('onMetalChanged', () => {
    it('should call hvacStandardsFacade.editStandard with the standardId and an updateStandardRequest', () => {
      const standardId = 'Standard Id';
      const standardName = 'Standard Name';
      const metalId = 'Metal Id';
      const metalName = 'Metal Name';
      const pressureClasses = [{name: 'pressureClass'}];
      const standards: Standard[] = [{ standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses }];
      const metals: Metal[] = [{ metalId, name: metalName }];
      const request: UpdateStandardRequest = { name: standardName, metalId, metalName, pressureClasses };
      component.selectedStandardId = standardId;
      component.standards = standards;
      component.metals = metals;

      component.onMetalChanged(metalId);

      expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, request);
    });
  });
});
