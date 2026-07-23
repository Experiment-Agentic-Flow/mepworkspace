import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardPropertiesComponent } from './standard-properties.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { UiStandard, ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: true,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('StandardPropertiesComponent', () => {
  let component: StandardPropertiesComponent;
  let fixture: ComponentFixture<StandardPropertiesComponent>;
  let hvacFacade: HvacStandardsFacade;
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DxTemplateModule,
        StandardPropertiesComponent,
        MepSpinnerDirectiveStub,
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardPropertiesComponent);
    component = fixture.componentInstance;
    component.standard = {
      id: 'standardId',
      pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }],
    } as UiStandard;
    hvacFacade.selectedStandardId$ = new Observable<string>();

    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<UiStandard[]>();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set component.standard when a standard is loaded', () => {
      const standardId = 'standardId';
      const standards = [
        {
          id: standardId,
          pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }],
        },
      ] as UiStandard[];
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
      expect(typeof options).toEqual(typeof ToolbarOptions);
    });
  });

  describe('hasPressureClasses', () => {
    it('should return true if pressureClasses is not empty', () => {
      component.standard.pressureClasses = [{ id: 'pressureClassId', name: 'pressureClass' }];

      expect(component.hasPressureClasses).toBeTruthy();
    });

    it('should return false if pressureClasses is null', () => {
      component.standard.pressureClasses = null;

      expect(component.hasPressureClasses).toBeFalsy();
    });

    it('should return false if pressureClasses is empty', () => {
      component.standard.pressureClasses = [];

      expect(component.hasPressureClasses).toBeFalsy();
    });

    it('should return false if standard is null', () => {
      component.standard = null;

      expect(component.hasPressureClasses).toBeFalsy();
    });
  });

  describe('hasStandard', () => {
    it('should return true if standard is not null', () => {
      component.standard = {
        id: 'standardId',
        pressureClasses: [{ id: 'pressureClassId', name: 'pressureClass' }],
      } as UiStandard;

      expect(component.hasStandard).toBeTruthy();
    });

    it('should return false if standard is null', () => {
      component.standard = null;

      expect(component.hasStandard).toBeFalsy();
    });
  });
});
