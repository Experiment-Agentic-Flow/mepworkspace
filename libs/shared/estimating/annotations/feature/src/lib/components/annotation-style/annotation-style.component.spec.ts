import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StateService } from '../../application-services/state.service';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationStyleComponent } from './annotation-style.component';

describe('AnnotationStyleComponent', () => {
  let component: AnnotationStyleComponent;
  let fixture: ComponentFixture<AnnotationStyleComponent>;

  const annotationsFacadeStub = {
    selectedAnnotationStyleId$: of(),
    selectedAnnotationStyleChanged: () => {},
  };

  const stateServiceStub = {
    isIndustrySelectionEnabled$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AnnotationStyleComponent, MockComponent(StyleSelectorComponent)],
      providers: [
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    { styleLevel: StyleLevel.Company, isIndustrySelectionEnabled: false },
    { styleLevel: StyleLevel.Job, isIndustrySelectionEnabled: true },
  ].forEach((testData) => {
    it(`should call onSelectedAnnotationStyleChanged() for (${testData.styleLevel}) styles with the isIndustrySelectionEnabled flag (${testData.isIndustrySelectionEnabled})`, () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(testData.isIndustrySelectionEnabled);
      fixture = TestBed.createComponent(AnnotationStyleComponent);
      component = fixture.componentInstance;
      
      const expectedSpy = spyOn(annotationsFacade, 'selectedAnnotationStyleChanged');

      component.onSelectedAnnotationStyleChanged('id-1');
      fixture.detectChanges();
      expect(expectedSpy).toHaveBeenCalledWith('id-1', testData.styleLevel);
    });
  });
});
