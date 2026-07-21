import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SharedGraphicalTakeoffApi, WorkspaceToCreate } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  PendingWorkspaceCalibration,
  ScaleCalibrationTool,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  DevextremeTestDoublesModule,
  DxPopupTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { CreateWorkspacePopupComponent } from './create-workspace-popup.component';

describe('CreateWorkspacePopupComponent', () => {
  let component: CreateWorkspacePopupComponent;
  let fixture: ComponentFixture<CreateWorkspacePopupComponent>;

  let sessionStorageService: Partial<SessionStorageService>;
  let scalesServiceStub: Partial<ScalesService>;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stateService: StateService;

  beforeEach(async () => {
    sessionStorageService = {
      get: (key: string) => {
        return '' as any;
      },
      set: (key: string, value: string) => {},
    };
    jest.spyOn(sessionStorageService, 'set');

    scalesServiceStub = {
      scales$: of([{ id: 'test' } as Scale]),
    };

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get workspaceToCreate() {
        return signal(undefined);
      },
      setCanvasTool: jest.fn(),
      resetWorkspaceToCreate: jest.fn(),
    });

    stateService = MockService(StateService, {
      isCurrentDrawingScaleIsometric$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
        FormsModule,
        ReactiveFormsModule,
        NgSelectModule,
      ],
      declarations: [DxPopupTestDoubleComponent, CreateWorkspacePopupComponent],
      providers: [
        FormBuilder,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: SessionStorageService, useFactory: () => sessionStorageService },
        { provide: StateService, useFactory: () => stateService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent(beforeChangeDetection?: () => void) {
    fixture = TestBed.createComponent(CreateWorkspacePopupComponent);
    component = fixture.componentInstance;
    beforeChangeDetection?.();
    fixture.detectChanges();
    return component;
  }

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  describe('constructor', () => {
    describe('workspaceToCreate', () => {
      it('should display the create workspace popup', () => {
        const scale1 = { id: 'workspace-detail-scale-id-1', scaleType: ScaleType.Metric } as Scale;
        const scale2 = { id: 'workspace-detail-scale-id-2', scaleType: ScaleType.Metric } as Scale;
        scalesServiceStub.scales$ = of([scale1, scale2]);
        const data = {
          workspace: {
            label: 'workspace-label',
            detailScale: scale1,
          },
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent();

        expect(component.workspaceToCreate()).toEqual(data);
        expect(component.label.value).toBe('workspace-label');
        expect(component.detailScale.value).toEqual(scale1);
        expect(component.scalesData()).toEqual([scale1, scale2]);
      });

      it('should NOT display the create workspace popup', () => {
        const scale1 = { id: 'workspace-detail-scale-id-1', scaleType: ScaleType.Metric } as Scale;
        const scale2 = { id: 'workspace-detail-scale-id-2', scaleType: ScaleType.Metric } as Scale;
        scalesServiceStub.scales$ = of([scale1, scale2]);
        const data = null as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent();

        expect(component.workspaceToCreate()).toBeFalsy();
        expect(component.label.value).toBeFalsy();
        expect(component.detailScale.value).toBeFalsy();
      });
    });
  });

  it('should include all state scales + calibrated scale', () => {
    expect(createComponent().scalesData()).toEqual(<Scale[]>[{ id: 'test' }]);
  });

  it('should not be visible initially', () => {
    createComponent();
    const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
    expect(dxPopupElement.visible).toBeFalsy();
  });

  describe('display()', () => {
    it('should set popup as visible if given a workspace', () => {
      const data = {
        workspace: {
          id: 'test',
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();
      fixture.detectChanges();

      const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
      expect(dxPopupElement.visible).toBeTruthy();
    });

    it('should set form label value', () => {
      const data = {
        workspace: {
          label: 'testValue',
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.label.value).toBe('testValue');
    });

    it('should set form detailScale value if found among scales', () => {
      const scales = [
        { id: 'testScaleId0', name: 'Scale 0' },
        { name: 'Scale Without Id' },
        null,
        { id: 'testScaleId1', name: 'Scale 1' },
        { id: 'testScaleId2', name: 'Scale 2' },
      ] as Scale[];
      scalesServiceStub.scales$ = of(scales);
      const data = {
        workspace: {
          detailScale: { id: 'testScaleId1' },
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.detailScale.value).toBe(scales[3]);
    });

    it('should NOT set form detailScale value if NOT found among scales', () => {
      const data = {
        workspace: {
          detailScale: { id: 'notAnIdThatExists' },
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.detailScale.value).toBe(null);
    });

    it('should NOT set form detailScale value if workspace does NOT have detailScale id', () => {
      const data = {
        workspace: {
          detailScale: {},
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.detailScale.value).toBe(null);
    });

    it('should NOT set form detailScale value if workspace does NOT have detailScale', () => {
      const data = {
        workspace: {
          detailScale: null,
        },
      } as WorkspaceToCreate;
      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.detailScale.value).toBe(null);
    });

    it('should enable detailScale control if the current scale of drawing is NOT isometric', () => {
      const isCurrentDrawingScaleIsometricSubject = new BehaviorSubject<boolean>(false);
      stateService.isCurrentDrawingScaleIsometric$ = isCurrentDrawingScaleIsometricSubject.asObservable();

      createComponent();

      isCurrentDrawingScaleIsometricSubject.next(false);

      expect(component.detailScale.enabled).toEqual(true);
    });

    it('should disable detailScale control if the current scale of drawing is isometric', () => {
      const isCurrentDrawingScaleIsometricSubject = new BehaviorSubject<boolean>(false);
      stateService.isCurrentDrawingScaleIsometric$ = isCurrentDrawingScaleIsometricSubject.asObservable();

      createComponent();

      isCurrentDrawingScaleIsometricSubject.next(true);

      expect(component.detailScale.enabled).toEqual(false);
    });

    describe('scaleDropdown', () => {
      it('should adapt dropdown options panel position when the window is resized', () => {
        createComponent();
        const popup = fixture.debugElement.query(By.css('#create-workspace-popup-dropdown'))
          .componentInstance as DxPopupComponent;
        const contentElement = { parentElement: { style: { overflow: undefined } }, classList: { remove: jest.fn() } };
        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: 'create-workspace-popup-dropdown' },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.parentElement.style.overflow).toEqual('visible');
        expect(contentElement.classList.remove).toHaveBeenCalledWith('dx-popup-content-scrollable');
      });
    });

    describe('if skipping', () => {
      beforeEach(() => {
        jest.spyOn(sessionStorageService, 'get').mockReturnValue(true);
      });

      it('should save', () => {
        const data = {
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: (() => {}) as any,
          },
          saveCallback: () => {},
          cancelCallback: () => {},
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent(() => {
          jest.spyOn(component, 'save').mockImplementation(() => {});
        });

        expect(component.save).toHaveBeenCalled();
      });
    });

    describe('if NOT skipping', () => {
      beforeEach(() => {
        jest.spyOn(sessionStorageService, 'get').mockReturnValue(false);
      });

      it('should NOT save', () => {
        const data = {
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: (() => {}) as any,
          },
          saveCallback: () => {},
          cancelCallback: () => {},
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent(() => {
          jest.spyOn(component, 'save').mockImplementation(() => {});
        });

        expect(component.save).not.toHaveBeenCalled();
      });
    });
  });

  describe('save()', () => {
    describe('if displayed', () => {
      it('should call save callback', () => {
        const data = {
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: (() => {}) as any,
          },
          saveCallback: jest.fn() as any,
          cancelCallback: () => {},
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent().save();

        expect(data.saveCallback).toHaveBeenCalled();
      });

      [true, false].forEach((value) =>
        it(`should set skip value (${value}) in session storage`, () => {
          const data = {
            workspace: {
              label: 'testLabel',
              detailScale: { id: 'test' },
              set: (() => {}) as any,
            },
            saveCallback: () => {},
            cancelCallback: () => {},
          } as WorkspaceToCreate;
          jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

          createComponent();
          component.skip.setValue(value);
          component.save();

          expect(sessionStorageService.set).toHaveBeenCalledWith('skipCreateWorkspacePopup', value);
        })
      );

      it('should reset', () => {
        const saveCallback = () => {};
        const saveMock = jest.fn(saveCallback);
        const data = signal({
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: (() => {}) as any,
          },
          saveCallback: saveMock as any,
          cancelCallback: () => {},
        } as WorkspaceToCreate);
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockImplementation(data);
        jest.spyOn(sharedGraphicalTakeoffApi, 'resetWorkspaceToCreate').mockImplementation(() => {
          data.set(undefined);
        });

        createComponent().save();

        fixture.detectChanges();
        const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        expect(dxPopupElement.visible).toBeFalsy();

        saveMock.mockReset();
        component.save();
        expect(saveMock).not.toHaveBeenCalled();
      });

      describe('properties set', () => {
        let workspace, callbackData;
        beforeEach(() => {
          workspace = {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set(args) {
              Object.assign(this, args);
            },
          };
          callbackData = {
            workspace,
            saveCallback: () => {},
            cancelCallback: () => {},
          };
          jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(callbackData);
        });

        describe('label', () => {
          it('should not be changed if form is invalid (label is empty)', () => {
            createComponent();

            component.label.setValue('');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should not be changed if form is invalid (label is whitespace)', () => {
            createComponent();

            component.label.setValue(' ');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should be retained if it was NOT changed', () => {
            createComponent().save();
            expect(workspace.label).toBe('testLabel');
          });

          it('should be changed if it was changed', () => {
            createComponent();

            component.label.setValue('updatedLabel');
            component.save();

            expect(workspace.label).toBe('updatedLabel');
          });
        });

        describe('detailScale', () => {
          it('should be retained if it was NOT changed', () => {
            createComponent().save();
            expect(workspace.detailScale).toEqual({ id: 'test' });
          });

          it('should be changed if it was changed', () => {
            createComponent();
            const changedScale = { id: 'changedId' };

            component.detailScale.setValue(changedScale);
            component.save();

            expect(workspace.detailScale).toBe(changedScale);
          });
        });
      });
    });
  });

  describe('cancel()', () => {
    it('if NOT displayed, should do nothing', () => {
      expect(() => {
        createComponent().cancel();
      }).not.toThrow();
    });

    describe('if displayed', () => {
      it('should call cancel callback', () => {
        const data = {
          workspace: {},
          saveCallback: () => {},
          cancelCallback: jest.fn() as any,
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent().cancel();

        expect(data.cancelCallback).toHaveBeenCalled();
      });

      it('should reset', () => {
        const cancelCallback = () => {};
        const cancelMock = jest.fn(cancelCallback);
        const data = signal({
          workspace: {},
          saveCallback: () => {},
          cancelCallback: cancelMock as any,
        } as WorkspaceToCreate);
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockImplementation(data);
        jest.spyOn(sharedGraphicalTakeoffApi, 'resetWorkspaceToCreate').mockImplementation(() => {
          data.set(undefined);
        });

        createComponent().cancel();

        fixture.detectChanges();
        const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        expect(dxPopupElement.visible).toBeFalsy();

        cancelMock.mockReset();
        component.cancel();
        expect(cancelMock).not.toHaveBeenCalled();
      });

      it(`should NOT set skip value in session storage`, () => {
        const data = {
          workspace: {},
          saveCallback: () => {},
          cancelCallback: () => {},
        } as WorkspaceToCreate;
        jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

        createComponent().cancel();

        expect(sessionStorageService.set).not.toHaveBeenCalled();
      });
    });
  });

  describe('onShown', () => {
    it('should set select the text from createWorkspaceNameInput', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#create-workspace-popup-dropdown'))
        .componentInstance as DxPopupComponent;

      const createWorkspaceNameInput = fixture.debugElement.query(By.css('#createWorkspaceNameInput')).nativeElement;
      const select = () => {};
      let selectMock = jest.fn(select);
      createWorkspaceNameInput.select = selectMock;

      popup.onShown.emit();
      expect(createWorkspaceNameInput.select).toHaveBeenCalled();
    });
  });

  describe('onCalibrate()', () => {
    it('should add calibrated scale to scalesData when calibration is completed', () => {
      const scale1 = { id: 'scale-1', name: 'Scale 1', scaleType: ScaleType.Metric } as Scale;
      const scale2 = { id: 'scale-2', name: 'Scale 2', scaleType: ScaleType.Metric } as Scale;
      scalesServiceStub.scales$ = of([scale1, scale2]);

      const data = {
        workspace: {
          label: 'Test Workspace',
          detailScale: scale1,
          set: (args) => {
            Object.assign(data.workspace, args);
          },
        },
        saveCallback: jest.fn(),
        cancelCallback: jest.fn(),
      } as unknown as WorkspaceToCreate;

      const customScale = {
        id: 'custom-scale-id',
        name: 'Custom Calibrated Scale',
        scaleType: ScaleType.Metric,
      } as Scale;

      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.scalesData()).toEqual([scale1, scale2]);

      component.onCalibrate();

      const canvasTool = jest.spyOn(sharedGraphicalTakeoffApi, 'setCanvasTool').mock.calls[0][0];
      const pendingCalibration = (canvasTool as ScaleCalibrationTool).pendingCalibration as PendingWorkspaceCalibration;
      pendingCalibration.saveCallback(customScale);

      expect(component.scalesData()).toEqual([scale1, scale2, customScale]);
      expect(component.detailScale.value).toEqual(customScale);
      expect(component.isCustomScaleSelected).toBeFalsy();
    });

    it('should not add any scale to scale to scalesData when calibration is canceled', () => {
      const scale1 = { id: 'scale-1', name: 'Scale 1', scaleType: ScaleType.Metric } as Scale;
      const scale2 = { id: 'scale-2', name: 'Scale 2', scaleType: ScaleType.Metric } as Scale;
      scalesServiceStub.scales$ = of([scale1, scale2]);

      const data = {
        workspace: {
          label: 'Test Workspace',
          detailScale: scale1,
          set: (args) => {
            Object.assign(data.workspace, args);
          },
        },
        saveCallback: jest.fn(),
        cancelCallback: jest.fn(),
      } as unknown as WorkspaceToCreate;

      jest.spyOn(sharedGraphicalTakeoffApi, 'workspaceToCreate').mockReturnValue(data);

      createComponent();

      expect(component.scalesData()).toEqual([scale1, scale2]);

      component.onCalibrate();

      const canvasTool = jest.spyOn(sharedGraphicalTakeoffApi, 'setCanvasTool').mock.calls[0][0];
      const pendingCalibration = (canvasTool as ScaleCalibrationTool).pendingCalibration as PendingWorkspaceCalibration;
      pendingCalibration.cancelCallback();

      expect(component.scalesData()).toEqual([scale1, scale2]);
      expect(component.detailScale.value).toEqual(scale1);
      expect(component.isCustomScaleSelected).toBeFalsy();
    });
  });
});
