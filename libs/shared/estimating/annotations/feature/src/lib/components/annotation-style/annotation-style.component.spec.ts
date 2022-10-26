import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationStyleComponent } from './annotation-style.component';

describe('AnnotationStyleComponent', () => {
  let component: AnnotationStyleComponent;
  let fixture: ComponentFixture<AnnotationStyleComponent>;
  const stateServiceStub = {
    featureStyles$: of(),
  };

  const annotationsFacadeStub = {
    selectedAnnotationStyleId$: of(),
    selectedAnnotationStyleChanged: () => {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationStyleComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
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

  it('should call onSelectedAnnotationStyleChanged()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedSpy = spyOn(annotationsFacade, 'selectedAnnotationStyleChanged');

    component.onSelectedAnnotationStyleChanged('id-1');
    fixture.detectChanges();
    expect(expectedSpy).toHaveBeenCalled();
  });
});
