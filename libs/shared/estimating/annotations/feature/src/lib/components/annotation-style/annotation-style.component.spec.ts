import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [MockComponent(StyleSelectorComponent), AnnotationStyleComponent],
      providers: [{ provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub }],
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
