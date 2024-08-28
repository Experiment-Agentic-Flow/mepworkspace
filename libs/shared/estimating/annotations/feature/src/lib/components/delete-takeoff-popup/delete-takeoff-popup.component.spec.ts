import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { DeleteTakeOffPopupComponent } from './delete-takeoff-popup.component';

describe('DeleteTakeoffPopupComponent', () => {
  let component: DeleteTakeOffPopupComponent;
  let fixture: ComponentFixture<DeleteTakeOffPopupComponent>;
  let debugElement: DebugElement;
  const annotationsFacade = MockService(AnnotationsFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxPopupModule),
      ],
      providers: [{ provide: AnnotationsFacade, useValue: annotationsFacade }],
      declarations: [DeleteTakeOffPopupComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DeleteTakeOffPopupComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call annotationsFacade.confirmDeleteLinkedGroup onDeleteTakeoff', () => {
    TestBed.inject(AnnotationsFacade);
    jest.spyOn(annotationsFacade, 'confirmDeleteLinkedGroup');
    component.confirm();
    expect(annotationsFacade.confirmDeleteLinkedGroup).toHaveBeenCalled();
  });

  it('should call annotationsFacade.cancelDeleteLinkedGroup on cancel', () => {
    TestBed.inject(AnnotationsFacade);
    jest.spyOn(annotationsFacade, 'cancelDeleteLinkedGroup');
    component.cancel();
    expect(annotationsFacade.cancelDeleteLinkedGroup).toHaveBeenCalled();
  });
});
