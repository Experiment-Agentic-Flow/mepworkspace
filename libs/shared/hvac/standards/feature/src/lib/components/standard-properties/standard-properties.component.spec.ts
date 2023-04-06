import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardPropertiesComponent } from './standard-properties.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';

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
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {

    it('should set isPropertiesViewVisible to false and isSpinnerVisible to true on selectedStandardId$', () => {
      const standardId = 'standardId';
      hvacFacade.selectedStandardId$ = of(standardId);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeTrue();
    });

    it('should set isPropertiesViewVisible to true and isSpinnerVisible to false on selectedStandardId$', () => {
      const standardId = 'standardId';
      hvacFacade.selectedStandardId$ = of(standardId);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeTrue();
      expect(component.isSpinnerVisible).toBeFalse();      
    });

    it('should set isPropertiesViewVisible to false and isSpinnerVisible to false on invalid selectedStandardId$', () => {
      hvacFacade.selectedStandardId$ = of(undefined);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeFalse();
      expect(component.isSpinnerVisible).toBeFalse();
    });
  });
});
