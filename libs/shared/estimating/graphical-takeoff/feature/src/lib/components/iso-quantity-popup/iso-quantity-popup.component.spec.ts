import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, LengthTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { IsoQuantityPopupComponent } from './iso-quantity-pop.component';

describe('IsoQuantityPopupComponent', () => {
  let annotationsApi: AnnotationsApi;
  let component: IsoQuantityPopupComponent;
  let drawingsApi: DrawingsApi;
  let fixture: ComponentFixture<IsoQuantityPopupComponent>;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal(null),
    });
    drawingsApi.selectedDrawing$ = of(<any>{ scale: { drawingUoM: { abbreviation: 'mm' } } });

    annotationsApi = MockService(AnnotationsApi, {
      loadAnnotationsForDrawing: jest.fn(),
      handleGroupPersistence: jest.fn(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isoInputRequested$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [IsoQuantityPopupComponent, MockComponent(DxPopupComponent)],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(IsoQuantityPopupComponent);
    component = fixture.componentInstance;
    component.quantityForm = formBuilder.group({
      quantity: [0, [Validators.required, Validators.min(0.25)]],
    });
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('annotationLengthUom$ should emit abbreviation from selectedDrawingScale ', (done) => {
    createComponent();
    component.annotationLengthUom$.subscribe((abbreviation) => {
      expect(abbreviation).toBe('mm');
      done();
    });
  });

  describe('onSave()', () => {
    it('should not call annotationsApi handleGroupPersistence if quantityForm is invalid', () => {
      createComponent();

      component.onSave();

      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should call annotationsApi handleGroupPersistence if quantityForm is valid', () => {
      sharedGraphicalTakeoffFacade.isoInputRequested$ = of({
        id: 'testGroupId',
      } as AnnotationGroup<LengthTakeoffAnnotation>);
      createComponent();
      component.quantityForm.controls['quantity'].setValue(25);

      component.onSave();

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: [{ id: 'testGroupId', totalIsoLength: 25 }],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: undefined,
      });
    });
  });

  describe('cancel()', () => {
    it('should not call annotationsApi loadAnnotationsForDrawing if annotationsGroup is empty', () => {
      createComponent();

      component.cancel();

      expect(annotationsApi.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should not call annotationsApi loadAnnotationsForDrawing if annotationsGroup is empty', () => {
      sharedGraphicalTakeoffFacade.isoInputRequested$ = of({
        id: 'testGroupId',
      } as AnnotationGroup<LengthTakeoffAnnotation>);
      const drawing = signal({ id: 'testDrawingId' } as Drawing);
      jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(drawing);

      createComponent();

      component.cancel();

      expect(annotationsApi.loadAnnotationsForDrawing).toHaveBeenCalled();
    });
  });

  describe('onShown()', () => {
    it('should get querySelector of input', () => {
      const mockParentEl = document.createElement('div');
      const mockEl = document.createElement('input');
      mockEl.className = 'dx-texteditor-input';
      mockEl.value = 'test';
      mockParentEl.appendChild(mockEl);
      const event = <any>{ component: { content: () => mockParentEl } };
      createComponent();
      component.onShown(event);

      expect(component.onShown).toBeTruthy();
      expect(mockEl.value).toBe('test');
    });
  });
});
