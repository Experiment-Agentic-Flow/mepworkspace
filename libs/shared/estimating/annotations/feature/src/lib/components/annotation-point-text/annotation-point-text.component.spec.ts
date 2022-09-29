import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

import { AnnotationPointTextComponent } from './annotation-point-text.component';

describe('AnnotationPointTextComponent', () => {
  let component: AnnotationPointTextComponent;
  let fixture: ComponentFixture<AnnotationPointTextComponent>;
  const annotationsFacadeStub: AnnotationsFacade = <any>{
    selectedCircleAnnotations$: of(),
    selectedAnnotationPointTextChanged() {},
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationPointTextComponent],
      providers: [
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationPointTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('selectedCircleAnnotations$ should set  pointtext', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedCircleAnnotations$ = of(<any>[
      { pointext: 'text', id: 'textid', groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
    ]);

    const fixture = TestBed.createComponent(AnnotationPointTextComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedCircleAnnotations$.subscribe((data) => {
      expect(component.selectedCountAnnotations).toEqual(data);
      expect(component.pointText.value).toBe(data[0].pointText);
    });
  });
  it('selectedCircleAnnotations$ should set pointtext as empty', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedCircleAnnotations$ = of(undefined);

    const fixture = TestBed.createComponent(AnnotationPointTextComponent);
    const component = fixture.componentInstance;
    component.selectedCountAnnotations = undefined;
    fixture.detectChanges();

    annotationsFacade.selectedCircleAnnotations$.subscribe((data) => {
      expect(component.selectedCountAnnotations).toEqual(data);
      expect(component.pointText.value).toBe('');
    });
  });

  it('should emit an updatePointTextInput  for keyup event', () => {
    const fixture = TestBed.createComponent(AnnotationPointTextComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngAfterViewInit();
    fixture.whenStable();

    const editor = component.updatePointTextInput.nativeElement;
    editor.dispatchEvent(new KeyboardEvent('keyup'));
    fixture.detectChanges();
    expect(editor).toBeDefined();
  });
});
