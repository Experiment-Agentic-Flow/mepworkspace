import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardPropertiesComponent } from './standard-properties.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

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

    it('should set isPropertiesViewVisible to true on valid selectedStandardId$ and valid selectedShopId$', () => {
      hvacFacade.selectedStandardId$ = of('standardId');
      hvacFacade.selectedShopId$ = of('shopId');

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeTrue();
    });

    it('should set isPropertiesViewVisible to false on invalid selectedStandardId$', () => {
      hvacFacade.selectedStandardId$ = of(undefined);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeFalse();
    });

    it('should set isPropertiesViewVisible to false on invalid selectedShopId$', () => {
      hvacFacade.selectedShopId$ = of(undefined);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeFalse();
    });

    it('should set isPropertiesViewVisible to false on invalid selectedStandardId$ and invalid selectedShopId$', () => {
      hvacFacade.selectedStandardId$ = of(undefined);
      hvacFacade.selectedShopId$ = of(undefined);

      component.ngOnInit();

      expect(component.isPropertiesViewVisible$.value).toBeFalse();
    });
  });

  describe('getToolbarOptions', () => {
    it('should return ToolbarOptions', () => {
      const options = component.toolbarOptions;

      expect(options).not.toBeNull();
      expect(typeof (options)).toEqual(typeof (ToolbarOptions));
    });
  });
});
