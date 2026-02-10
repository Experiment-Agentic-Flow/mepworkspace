import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, ManualCountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AutoBranchingManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { AddEndpointComponent } from './add-endpoint.component';

describe('AddEndpointComponent', () => {
  let component: AddEndpointComponent;
  let fixture: ComponentFixture<AddEndpointComponent>;
  let annotationsApi: AnnotationsApi;
  let autoBranchingManager: AutoBranchingManager;
  let logger: Logger;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(async () => {
    annotationsApi = MockService(AnnotationsApi, {
      scheduleAnnotationGroupUpdate: jest.fn().mockName('scheduleAnnotationGroupUpdate').mockImplementation(),
      selectedAnnotationGroups: signal<AnnotationGroup[]>([]),
      selectedAnnotationIds: signal<string[]>([]),
    });

    autoBranchingManager = MockService(AutoBranchingManager);
    spyOnAllFunctions(autoBranchingManager);

    logger = MockService(Logger, {
      warn: jest.fn().mockName('warn').mockImplementation(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get showAddEndpointPopup() {
        return signal(false);
      },
      startPointsForConnection: signal<string[]>([]),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockDirective(TranslocoDirective),
        DevextremeTestDoublesModule,
        AddEndpointComponent,
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutoBranchingManager, useValue: autoBranchingManager },
        { provide: Logger, useValue: logger },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddEndpointComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('noWhitespaceValidator', () => {
    it('should return null when input is valid', () => {
      const nameControl = createComponent().endPointForm.get('name');
      nameControl.setValue('valid-input');

      expect(nameControl.errors).toEqual(null);
    });

    it('should return whitespace error when input is whitespace', () => {
      const nameControl = createComponent().endPointForm.get('name');
      nameControl.setValue(' ');

      expect(nameControl.errors).toEqual({ whitespace: true });
    });
  });

  describe('setShowAddEndpointPopup()', () => {
    [true, false].forEach((value) => {
      it(`should ${value ? 'show' : 'hide'} add endpoint popup`, () => {
        createComponent().setShowAddEndpointPopup(value);

        expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalledWith(value);
      });
    });
  });

  describe('onAddEndpointContentReady()', () => {
    it('should remove dx-popup-normal class from popup container', () => {
      const classList = {
        remove: jest.fn().mockName('remove'),
      };
      const e = {
        component: {
          content: jest.fn().mockName('content').mockReturnValue({
            parentElement: {
              classList,
            },
          }),
        },
      };

      createComponent().onAddEndpointContentReady(e);

      expect(classList.remove).toHaveBeenCalledWith('dx-popup-normal');
    });
  });

  describe('onSubmit', () => {
    it('should update the endpoint property of selected annotation and reset the form', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'id1', endPoint: { name: 'Old Endpoint name' } }],
      } as AnnotationGroup;

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

      createComponent();

      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.endPointForm, 'reset').mockImplementation();
      jest.spyOn(component.endPointForm, 'markAsUntouched').mockImplementation();

      const newEndpointName = 'New endpoint name';
      component.endPointForm.setValue({ name: newEndpointName }, { emitEvent: false });

      component.onSubmit();

      expect(annotationsApi.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('test-group-id', expect.any(Function));
      const updateFn = (annotationsApi.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: newEndpointName });

      expect(component.endPointForm.reset).toHaveBeenCalled();
      expect(component.endPointForm.markAsUntouched).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('should set pointText when it is missing', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'id1', endPoint: { name: 'Old Endpoint name' }, pointText: '' }],
      } as AnnotationGroup;

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

      createComponent();

      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);

      const newEndpointName = 'New endpoint name';
      component.endPointForm.setValue({ name: newEndpointName }, { emitEvent: false });

      component.onSubmit();

      const updateFn = (annotationsApi.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);

      const updatedAnnotation = group.annotations[0] as ManualCountTakeoffAnnotation;
      expect(updatedAnnotation.endPoint).toEqual({ name: newEndpointName });
      expect(updatedAnnotation.pointText).toBe(newEndpointName);
    });

    it('should not overwrite pointText when it is already set', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'id1', endPoint: { name: 'Old Endpoint name' }, pointText: 'Existing text' }],
      } as AnnotationGroup;

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

      createComponent();

      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);

      const newEndpointName = 'New endpoint name';
      component.endPointForm.setValue({ name: newEndpointName }, { emitEvent: false });

      component.onSubmit();

      const updateFn = (annotationsApi.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);

      const updatedAnnotation = group.annotations[0] as ManualCountTakeoffAnnotation;
      expect(updatedAnnotation.endPoint).toEqual({ name: newEndpointName });
      expect(updatedAnnotation.pointText).toBe('Existing text');
    });

    it('should not update if form is invalid', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(true);
      jest.spyOn(component.endPointForm, 'markAllAsTouched').mockImplementation();

      component.onSubmit();

      expect(component.endPointForm.markAllAsTouched).toHaveBeenCalled();
      expect(annotationsApi.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });

    it('should not update if endpoint name is empty spaces', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'markAllAsTouched').mockImplementation();
      component.endPointForm.setValue({ name: '    ' }, { emitEvent: false });
      component.endPointForm.updateValueAndValidity();

      component.onSubmit();

      expect(component.endPointForm.markAllAsTouched).toHaveBeenCalled();
      expect(annotationsApi.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });

    it('should not update if endpoint name is null', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'markAllAsTouched').mockImplementation();
      component.endPointForm.setValue({ name: null }, { emitEvent: false });
      component.endPointForm.updateValueAndValidity();

      component.onSubmit();

      expect(component.endPointForm.markAllAsTouched).toHaveBeenCalled();
      expect(annotationsApi.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });

    it('should not update if are selected multiple annotations', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);

      jest
        .spyOn(annotationsApi, 'selectedAnnotationGroups')
        .mockImplementation(
          signal([
            { id: 'test-group-id1', annotations: [] } as AnnotationGroup,
            { id: 'test-group-id2', annotations: [] } as AnnotationGroup,
          ])
        );
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['id1', 'id2'])); // More than one selected

      component.onSubmit();

      expect(logger.warn).toHaveBeenCalledWith('Expected exactly one selected annotation to create endpoint.');
      expect(annotationsApi.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });

    it('should not update if no annotation is selected', () => {
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal([])); // No selected

      createComponent();
      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);

      component.onSubmit();
      expect(logger.warn).toHaveBeenCalledWith('Expected exactly one selected annotation to create endpoint.');
      expect(annotationsApi.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });

    it('should connect start points to endpoint and reset start points when start points exist', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'endpoint-annotation-id', endPoint: { name: 'Old Endpoint name' } }],
      } as AnnotationGroup;

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['endpoint-annotation-id']));

      const startPointIds = ['start-point-id-1', 'start-point-id-2'];
      jest.spyOn(sharedGraphicalTakeoffFacade, 'startPointsForConnection').mockReturnValue(startPointIds);

      createComponent();

      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.endPointForm, 'reset').mockImplementation();
      jest.spyOn(component.endPointForm, 'markAsUntouched').mockImplementation();

      const newEndpointName = 'New endpoint name';
      component.endPointForm.setValue({ name: newEndpointName }, { emitEvent: false });

      component.onSubmit();

      expect(autoBranchingManager.connectPointsToEndpoint).toHaveBeenCalledWith(
        startPointIds,
        'endpoint-annotation-id'
      );
      expect(sharedGraphicalTakeoffFacade.resetStartPointsForConnection).toHaveBeenCalled();
    });

    it('should not connect start points to endpoint when start points array is empty', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'endpoint-annotation-id', endPoint: { name: 'Old Endpoint name' } }],
      } as AnnotationGroup;

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['endpoint-annotation-id']));

      jest.spyOn(sharedGraphicalTakeoffFacade, 'startPointsForConnection').mockReturnValue([]);

      createComponent();

      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.endPointForm, 'reset').mockImplementation();
      jest.spyOn(component.endPointForm, 'markAsUntouched').mockImplementation();

      const newEndpointName = 'New endpoint name';
      component.endPointForm.setValue({ name: newEndpointName }, { emitEvent: false });

      component.onSubmit();

      expect(autoBranchingManager.connectPointsToEndpoint).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.resetStartPointsForConnection).not.toHaveBeenCalled();
    });
  });

  describe('onCancel', () => {
    it('should reset the form and call sharedGraphicalTakeoffFacade.setShowAddEndpointPopup', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'reset').mockImplementation();
      jest.spyOn(component.endPointForm, 'markAsUntouched').mockImplementation();
      component.onCancel();

      expect(component.endPointForm.reset).toHaveBeenCalled();
      expect(component.endPointForm.markAsUntouched).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalled();
    });

    it('should reset start points for connection', () => {
      createComponent();
      jest.spyOn(component.endPointForm, 'reset').mockImplementation();
      jest.spyOn(component.endPointForm, 'markAsUntouched').mockImplementation();

      component.onCancel();

      expect(sharedGraphicalTakeoffFacade.resetStartPointsForConnection).toHaveBeenCalled();
    });
  });
});
