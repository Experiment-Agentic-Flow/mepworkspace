import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';

import { AnnotationFiltersPanelComponent } from './annotation-filters-panel.component';

describe('AnnotationFiltersPanelComponent', () => {
  let component: AnnotationFiltersPanelComponent;
  let fixture: ComponentFixture<AnnotationFiltersPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [      
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [ AnnotationFiltersPanelComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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

  describe('ngOnit', () => {
    it('Should create an array of translated annotation types', () => {
      
      expect(component.annotationTypes).toEqual([
        { name: 'en.sharedAnnotations.filters.nonTakeoff', value: '' },
        { name: 'en.sharedAnnotations.filters.linked', value: '' },
        { name: 'en.sharedAnnotations.filters.unlinked', value: '' }
      ]);
    });
  });

});
