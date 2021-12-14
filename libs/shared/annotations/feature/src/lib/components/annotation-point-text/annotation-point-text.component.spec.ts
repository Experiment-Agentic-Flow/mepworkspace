import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

import { AnnotationPointTextComponent } from './annotation-point-text.component';

describe('AnnotationPointTextComponent', () => {
  let component: AnnotationPointTextComponent;
  let fixture: ComponentFixture<AnnotationPointTextComponent>;
  const annotationsFacadeStub: AnnotationsFacade = <any>{
    selectedAnnotations$: of(),

  }
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationPointTextComponent],
      providers: [
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationPointTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('selectedAnnotations$ should set  pointtext', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotations$ = of(<any>[{ pointext: "text", id: 'textid', groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }])

    const fixture = TestBed.createComponent(AnnotationPointTextComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotations$.subscribe((data) => {
      expect(component.selctedCountAnnotations).toEqual(data);
      expect(component.pointText.value).toBe(data[0].text);

    });
  });
  it('selectedAnnotations$ should set pointtext as empty', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotations$ = of(undefined)

    const fixture = TestBed.createComponent(AnnotationPointTextComponent);
    const component = fixture.componentInstance;
    component.selctedCountAnnotations = undefined;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotations$.subscribe((data) => {
      expect(component.selctedCountAnnotations).toEqual(data);
      expect(component.pointText.value).toBe('');

    });
  });
});
