import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationDetailsComponent } from './annotation-details.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;

  const stateServiceStub = {
    featureAnnotationProperties$: of(),
  };

  const annotationsFacadeStub = {
    annotationType$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
