import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SaveWorkspaceCallbackData } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxSelectBoxModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { CreateWorkspacePopupComponent } from './create-workspace-popup.component';

describe('CreateWorkspacePopupComponent', () => {
  let component: CreateWorkspacePopupComponent;
  let fixture: ComponentFixture<CreateWorkspacePopupComponent>;

  let sessionStorageService: Partial<SessionStorageService>;
  let scalesServiceStub: Partial<ScalesService>;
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
        MockModule(DxSelectBoxModule),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [DxPopupTestDoubleComponent, CreateWorkspacePopupComponent],
      providers: [
        FormBuilder,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: SessionStorageService, useFactory: () => sessionStorageService },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateWorkspacePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should include all state scales + calibrated scale', (done) => {
    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[
        { id: 'test' },
        { id: SCALE_TO_BE_CALIBRATED_ID, name: 'canvas.calibratedScaleName' },
      ]);
      done();
    });
  });

  it('should not be visible initially', () => {
    const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
    expect(dxPopupElement.visible).toBeFalsy();
  });

  describe('display()', () => {
    it('should set popup as visible if given a workspace', () => {
      component.display({
        workspace: { id: 'test' },
      } as SaveWorkspaceCallbackData);

      fixture.detectChanges();
      const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
      expect(dxPopupElement.visible).toBeTruthy();
    });

    it('should set form label value', () => {
      component.display({
        workspace: { label: 'testValue' },
      } as SaveWorkspaceCallbackData);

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
      component.scales$ = of(scales);

      component.display({
        workspace: { detailScale: { id: 'testScaleId1' } },
      } as SaveWorkspaceCallbackData);

      expect(component.detailScale.value).toBe(scales[3]);
    });

    it('should NOT set form detailScale value if NOT found among scales', () => {
      component.display({
        workspace: { detailScale: { id: 'notAnIdThatExists' } },
      } as SaveWorkspaceCallbackData);

      expect(component.detailScale.value).toBe(null);
    });

    it('should NOT set form detailScale value if workspace does NOT have detailScale id', () => {
      component.display({
        workspace: { detailScale: {} },
      } as SaveWorkspaceCallbackData);

      expect(component.detailScale.value).toBe(null);
    });

    it('should NOT set form detailScale value if workspace does NOT have detailScale', () => {
      component.display({
        workspace: { detailScale: null },
      } as SaveWorkspaceCallbackData);

      expect(component.detailScale.value).toBe(null);
    });

    it('should enable detailScale control if the current scale of drawing is NOT isometric', () => {
      const isCurrentDrawingScaleIsometricSubject = new BehaviorSubject<boolean>(false);
      stateService.isCurrentDrawingScaleIsometric$ = isCurrentDrawingScaleIsometricSubject.asObservable();

      fixture = TestBed.createComponent(CreateWorkspacePopupComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      isCurrentDrawingScaleIsometricSubject.next(false);

      expect(component.detailScale.enabled).toEqual(true);
    });

    it('should disable detailScale control if the current scale of drawing is isometric', () => {
      const isCurrentDrawingScaleIsometricSubject = new BehaviorSubject<boolean>(false);
      stateService.isCurrentDrawingScaleIsometric$ = isCurrentDrawingScaleIsometricSubject.asObservable();

      fixture = TestBed.createComponent(CreateWorkspacePopupComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      isCurrentDrawingScaleIsometricSubject.next(true);

      expect(component.detailScale.enabled).toEqual(false);
    });

    describe('scaleDropdown', () => {
      it('should adapt dropdown options panel position when the window is resized', () => {
        const popup = fixture.debugElement.query(By.css('#create-workspace-popup-dropdown'))
          .componentInstance as DxPopupComponent;
        const contentElement = { parentElement: { style: { overflow: undefined } } };
        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: 'create-workspace-popup-dropdown' },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.parentElement.style.overflow).toEqual('visible');
      });
    });

    describe('if skipping', () => {
      beforeEach(() => {
        jest.spyOn(sessionStorageService, 'get').mockReturnValue(true);
      });

      it('should save', () => {
        jest.spyOn(component, 'save');

        component.display({
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: () => {},
          },
          saveCallback: () => {},
          cancelCallback: () => {},
        });

        expect(component.save).toHaveBeenCalled();
      });
    });

    describe('if NOT skipping', () => {
      beforeEach(() => {
        jest.spyOn(sessionStorageService, 'get').mockReturnValue(false);
      });

      it('should NOT save', () => {
        jest.spyOn(component, 'save');

        component.display({
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: () => {},
          },
          saveCallback: () => {},
          cancelCallback: () => {},
        });

        expect(component.save).not.toHaveBeenCalled();
      });
    });
  });

  describe('save()', () => {
    it('if NOT displayed, should do nothing', () => {
      expect(() => {
        component.save();
      }).not.toThrow();
    });

    describe('if displayed', () => {
      it('should call save callback', () => {
        const saveCallback = () => {};
        const saveMock = jest.fn(saveCallback);

        component.display({
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: () => {},
          },
          saveCallback: saveMock,
          cancelCallback: () => {},
        });

        component.save();

        expect(saveMock).toHaveBeenCalled();
      });

      [true, false].forEach((value) =>
        it(`should set skip value (${value}) in session storage`, () => {
          component.display({
            workspace: {
              label: 'testLabel',
              detailScale: { id: 'test' },
              set: () => {},
            },
            saveCallback: () => {},
            cancelCallback: () => {},
          });
          component.skip.setValue(value);

          component.save();

          expect(sessionStorageService.set).toHaveBeenCalledWith('skipCreateWorkspacePopup', value);
        })
      );

      it('should reset', () => {
        const saveCallback = () => {};
        let saveMock = jest.fn(saveCallback);
        component.display({
          workspace: {
            label: 'testLabel',
            detailScale: { id: 'test' },
            set: () => {},
          },
          saveCallback: saveMock,
          cancelCallback: () => {},
        });

        component.save();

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
        });

        describe('label', () => {
          it('should not be changed if form is invalid (label is empty)', () => {
            component.display(callbackData);

            component.label.setValue('');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should not be changed if form is invalid (label is whitespace)', () => {
            component.display(callbackData);

            component.label.setValue(' ');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should be retained if it was NOT changed', () => {
            component.display(callbackData);
            component.save();
            expect(workspace.label).toBe('testLabel');
          });

          it('should be changed if it was changed', () => {
            component.display(callbackData);

            component.label.setValue('updatedLabel');
            component.save();

            expect(workspace.label).toBe('updatedLabel');
          });
        });

        describe('detailScale', () => {
          it('should be retained if it was NOT changed', () => {
            component.display(callbackData);
            component.save();
            expect(workspace.detailScale).toEqual({ id: 'test' });
          });

          it('should be changed if it was changed', () => {
            component.display(callbackData);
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
        component.cancel();
      }).not.toThrow();
    });

    describe('if displayed', () => {
      it('should call cancel callback', () => {
        const cancelCallback = () => {};
        const cancelMock = jest.fn(cancelCallback);
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback: cancelMock,
        });

        component.cancel();

        expect(cancelMock).toHaveBeenCalled();
      });

      it('should reset', () => {
        const cancelCallback = () => {};
        const cancelMock = jest.fn(cancelCallback);
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback: cancelMock,
        });

        component.cancel();

        fixture.detectChanges();
        const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        expect(dxPopupElement.visible).toBeFalsy();

        cancelMock.mockReset();
        component.cancel();
        expect(cancelMock).not.toHaveBeenCalled();
      });

      it('should cancel and reset when dx-popup is hidden', () => {
        const cancelCallback = () => {};
        let cancelMock = jest.fn(cancelCallback);
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback: cancelMock,
        });
        fixture.detectChanges();

        // workspace is bound to dx-popup's visibility, and dx-popup sets it to false when Escape is pressed
        component.workspace = false;
        const dxPopupComponent = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        dxPopupComponent.onHiding.emit();

        fixture.detectChanges();
        expect(cancelMock).toHaveBeenCalled();
      });

      it(`should NOT set skip value in session storage`, () => {
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback: () => {},
        });

        component.cancel();

        expect(sessionStorageService.set).not.toHaveBeenCalled();
      });
    });
  });

  describe('onShown', () => {
    it('should set select the text from createWorkspaceNameInput', () => {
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
});
