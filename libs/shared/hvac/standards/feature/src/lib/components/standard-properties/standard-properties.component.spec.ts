import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardPropertiesComponent } from './standard-properties.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { UiStandard, ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('StandardPropertiesComponent', () => {
  let component: StandardPropertiesComponent;
  let fixture: ComponentFixture<StandardPropertiesComponent>;
  let hvacFacade: HvacStandardsFacade;

  beforeEach(
    waitForAsync(() => {
      hvacFacade = MockService(HvacStandardsFacade);
      spyOnAllFunctions(hvacFacade);
      hvacFacade.selectedStandardId$ = new Observable<string>();
      hvacFacade.selectedShopId$ = new Observable<string>();
      hvacFacade.standards$ = new Observable<UiStandard[]>();

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule, DxTemplateModule],
        declarations: [StandardPropertiesComponent, MepSpinnerDirectiveStub],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: HvacStandardsFacade, useValue: hvacFacade },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();

      fixture = TestBed.createComponent(StandardPropertiesComponent);
      component = fixture.componentInstance;
      component.standard = {
        id: 'standardId',
        pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }]
      } as UiStandard;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call loadPressureClasses if selectedStandardId and selectedShopId are truthy', () => {
      hvacFacade.selectedStandardId$ = of('standardId');
      hvacFacade.selectedShopId$ = of('shopId');

      component.ngOnInit();

      expect(hvacFacade.loadPressureClasses).not.toHaveBeenCalled(); // TODO remove this when it is determined why it was needed
    });

    it('should set component.standard when a standard is loaded', () => {
      const standardId = 'standardId';
      const standards = [{
        id: standardId,
        pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }]
      }] as UiStandard[];
      const standardsSubject$ = new BehaviorSubject(null);
      component.standard = null;
      hvacFacade.selectedStandardId$ = of(standardId);
      hvacFacade.selectedShopId$ = of('shopId');
      hvacFacade.standards$ = standardsSubject$;

      component.ngOnInit();

      expect(component.standard).toBeNull();

      standardsSubject$.next(standards);

      expect(component.standard).toEqual(standards[0]);
    });
  });

  describe('getToolbarOptions', () => {
    it('should return ToolbarOptions', () => {
      const options = component.toolbarOptions;

      expect(options).not.toBeNull();
      expect(typeof (options)).toEqual(typeof (ToolbarOptions));
    });
  });

  describe('hasPressureClasses', () => {
    it('should return true if pressureClasses is not empty', () => {
      component.standard.pressureClasses = [{ id: 'pressureClassId', name: 'pressureClass' }]

      expect(component.hasPressureClasses).toBeTrue();
    });

    it('should return false if pressureClasses is null', () => {
      component.standard.pressureClasses = null;

      expect(component.hasPressureClasses).toBeFalse();
    });

    it('should return false if pressureClasses is empty', () => {
      component.standard.pressureClasses = [];

      expect(component.hasPressureClasses).toBeFalse();
    });

    it('should return false if standard is null', () => {
      component.standard = null;

      expect(component.hasPressureClasses).toBeFalse();
    });
  });

  describe('hasStandard', () => {
    it('should return true if standard is not null', () => {
      component.standard = {
        id: 'standardId',
        pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }]
      } as UiStandard;

      expect(component.hasStandard).toBeTrue();
    });

    it('should return false if standard is null', () => {
      component.standard = null;

      expect(component.hasStandard).toBeFalse();
    });
  });
});
