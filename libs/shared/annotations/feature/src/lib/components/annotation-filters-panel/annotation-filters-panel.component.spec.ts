import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationFilterCategory, AnnotationFilterChangeEvent } from '@hcworkspace/shared/annotations/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { AnnotationFiltersPanelComponent } from './annotation-filters-panel.component';

describe('AnnotationFiltersPanelComponent', () => {
  let component: AnnotationFiltersPanelComponent;
  let fixture: ComponentFixture<AnnotationFiltersPanelComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  const stateServiceStub = <any>{
    enableUnlinkedFeature$: of(true),
    featureLayers$: of(true)
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [ AnnotationFiltersPanelComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub},
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    [true, false].forEach((value) =>
      it(`should set isUnlinkedEnabled to ${value} from stateService's enableUnlinkedFeature`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableUnlinkedFeature$ = of(value);
        fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isUnlinkedEnabled).toBe(value);
      })
    );

    [true, false].forEach((value) =>
      it(`should set isLayersEnabled to ${value} from stateService's featureLayers`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureLayers$ = of(value);
        fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isLayersEnabled).toBe(value);
      })
    );
  });

  describe('ngOnInit', () => {
    it('Should translate the annotation filters', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate');

      fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
      component = fixture.componentInstance;
      component.isUnlinkedEnabled = true;
      fixture.detectChanges();

      expect(translationSpy).toHaveBeenCalledTimes(3);
    });

    it('Should have two annotation types if isUnlinkedEnabled is false', () => {
      fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
      component = fixture.componentInstance;
      component.isUnlinkedEnabled = false;
      fixture.detectChanges();

      expect(component.annotationTypes.length).toBe(2);
    });

    it('Should have three annotation types if isUnlinkedEnabled is true', () => {
      fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
      component = fixture.componentInstance;
      component.isUnlinkedEnabled = true;
      fixture.detectChanges();

      expect(component.annotationTypes.length).toBe(3);
    });
  });

  describe('onCheckboxChange', () => {

    it('should emit a filter change event', () => {
      spyOn(component.annotationFilterChange, 'emit');

      component.filterState = null;
      const category = AnnotationFilterCategory.User;
      const event: AnnotationFilterChangeEvent = {state: null, category};

      component.onCheckboxChange(null, category);

      expect(component.annotationFilterChange.emit).toHaveBeenCalledWith(event);
    });
  });

});
