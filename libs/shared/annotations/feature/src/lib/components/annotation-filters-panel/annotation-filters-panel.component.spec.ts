import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationFilterCategory, AnnotationFilterChangeEvent } from '@hcworkspace/shared/annotations/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { of } from 'rxjs';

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [ AnnotationFiltersPanelComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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

  describe('ngOnInit', () => {
    it('Should translate the annotation filters', () => {

      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate');

      fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(translationSpy).toHaveBeenCalledTimes(3);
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
