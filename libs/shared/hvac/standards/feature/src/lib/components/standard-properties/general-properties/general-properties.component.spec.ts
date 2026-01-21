import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { GeneralPropertiesComponent } from './general-properties.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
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

  beforeEach(
    waitForAsync(() => {

      hvacFacade = MockService(HvacStandardsFacade);
      hvacFacade.selectedStandardId$ = new Observable<string>();
      hvacFacade.standards$ = new Observable<UiStandard[]>();

      TestBed.configureTestingModule({
        providers: [
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: HvacStandardsFacade, useValue: hvacFacade },
        provideZoneChangeDetection()
      ],
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }), 
          TranslocoLocaleModule, DxTemplateModule, GeneralPropertiesComponent, MepSpinnerDirectiveStub
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralPropertiesComponent);
    component = fixture.componentInstance;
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
