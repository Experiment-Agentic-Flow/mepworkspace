import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationBaseFilter, AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationFiltersService } from '../../services/annotation-filters.service';

import { AnnotationFiltersPanelComponent } from './annotation-filters-panel.component';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

describe('AnnotationFiltersPanelComponent', () => {
  let component: AnnotationFiltersPanelComponent;
  let fixture: ComponentFixture<AnnotationFiltersPanelComponent>;
  let annotationFiltersService: AnnotationFiltersService;
  let annotationsFacade: AnnotationsFacade;

  const stateServiceStub = <any>{
    featureLayers$: of(true),
  };

  beforeEach(async () => {
    annotationFiltersService = MockService(AnnotationFiltersService);
    spyOnAllFunctions(annotationFiltersService);
    annotationFiltersService.baseFilters$ = of(new AnnotationFilterState());

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.isEstimatingFilteringEnabled$ = of(true);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AnnotationFiltersPanelComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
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

  describe('constructor', () => {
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

  describe('onCheckboxChange', () => {
    it('should call updateAnnotationBaseFilters', () => {
      const user: AnnotationBaseFilter = { id: 'id01', name: 'user', isChecked: true };
      const layer: AnnotationBaseFilter = { id: 'id02', name: 'layer', isChecked: false };
      const annotationType: AnnotationBaseFilter = { id: 'showNonTakeoff', name: 'showNonTakeoff', isChecked: true };

      component.filterState = { users: [user], layers: [layer], annotationTypes: [annotationType], isDisabled: true };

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

        component.toggleEstimationFilters({value: toggleValue});

        expect(annotationsFacade.toggleEstimatingFilters).toHaveBeenCalledOnceWith(toggleValue);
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
