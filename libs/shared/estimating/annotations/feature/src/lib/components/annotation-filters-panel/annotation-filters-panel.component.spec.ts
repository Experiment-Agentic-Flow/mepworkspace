import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationBaseFilter, AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationFiltersService } from '../../services/annotation-filters.service';

import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFiltersPanelComponent } from './annotation-filters-panel.component';

describe('AnnotationFiltersPanelComponent', () => {
  let component: AnnotationFiltersPanelComponent;
  let fixture: ComponentFixture<AnnotationFiltersPanelComponent>;
  let annotationFiltersService: AnnotationFiltersService;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(async () => {
    annotationFiltersService = MockService(AnnotationFiltersService);
    //spyOnAllFunctions(annotationFiltersService);
    annotationFiltersService.baseFilters$ = of(new AnnotationFilterState());

    annotationsFacade = MockService(AnnotationsFacade);
    //spyOnAllFunctions(annotationsFacade);
    annotationsFacade.isEstimatingFilteringEnabled$ = of(true);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [AnnotationFiltersPanelComponent],
      providers: [
        { provide: AnnotationFiltersService, useFactory: () => annotationFiltersService },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCheckboxChange', () => {
    it('should call updateAnnotationBaseFilters', () => {
      const user: AnnotationBaseFilter = { id: 'id01', name: 'user', isChecked: true };
      const layer: AnnotationBaseFilter = { id: 'id02', name: 'layer', isChecked: false };
      const annotationType: AnnotationBaseFilter = { id: 'showNonTakeoff', name: 'showNonTakeoff', isChecked: true };

      component.filterState = { users: [user], layers: [layer], annotationTypes: [annotationType], isDisabled: true };
      jest.spyOn(annotationFiltersService, "updateAnnotationBaseFilters");

      component.onCheckboxChange();

      expect(annotationFiltersService.updateAnnotationBaseFilters).toHaveBeenCalledWith({
        users: [user],
        layers: [layer],
        annotationTypes: [annotationType],
        isDisabled: true,
      });
    });
  });

  describe('enableEstimatingFiltersToggled', () => {
    [true, false].forEach((toggleValue) =>
      it('should call updateAnnotationBaseFilters', () => {
        const user: AnnotationBaseFilter = { id: 'id01', name: 'user', isChecked: true };
        const layer: AnnotationBaseFilter = { id: 'id02', name: 'layer', isChecked: false };
        const annotationType: AnnotationBaseFilter = { id: 'showNonTakeoff', name: 'showNonTakeoff', isChecked: true };

        component.filterState = {
          users: [user],
          layers: [layer],
          annotationTypes: [annotationType],
          isDisabled: true,
        };

        jest.spyOn(annotationsFacade, "toggleEstimatingFilters");
        jest.spyOn(annotationFiltersService, "updateAnnotationBaseFilters");

        component.toggleEstimationFilters({ value: toggleValue });

        expect(annotationsFacade.toggleEstimatingFilters).toHaveBeenCalledTimes(1);
        expect(annotationsFacade.toggleEstimatingFilters).toHaveBeenCalledWith(toggleValue);
        expect(annotationFiltersService.updateAnnotationBaseFilters).toHaveBeenCalledWith({
          users: [user],
          layers: [layer],
          annotationTypes: [annotationType],
          isDisabled: true,
        });
      })
    );
  });
});
