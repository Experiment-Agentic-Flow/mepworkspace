import { CdkTrapFocus } from '@angular/cdk/a11y';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FormBuilder,
  FormControl,
  FormControlStatus,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';
import { TakeoffMeasureComponent } from '../takeoff-measure/takeoff-measure.component';
import { TakeoffPanelComponent } from './takeoff-panel.component';
import { featureScopeName } from '../../transloco.scope';

describe('TakeoffPanelComponent', () => {
  const cancelTakeoffSubject = new Subject<any>();
  const activeTakeoffSubject = new Subject<any>();
  const takeoffErrorSubject = new Subject<any>();
  const takeoffFinishedSubject = new Subject<void>();
  const isTakeoffPanelOpenSubject = new BehaviorSubject<boolean>(true);

  beforeEach(async () => {
    const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpen$: isTakeoffPanelOpenSubject.asObservable(),
      cancelTakeoff$: cancelTakeoffSubject.asObservable(),
      activeTakeoff$: activeTakeoffSubject.asObservable(),
      isLinkedMeasureCommitted: signal(false),
      isTwoStageCommit: signal(false),
      isMeasureLinked: signal(false),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffError$: takeoffErrorSubject.asObservable(),
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
    });

    const afterClosedSubject = new Subject<boolean>();
    const mepDialogService = MockService(MepDialogService, {
      customDialog: jest.fn().mockReturnValue({ afterClosed$: afterClosedSubject.asObservable() }),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              [featureScopeName]: {
                takeoffPanel: {
                  cancelConfirmation: {
                    title: 'Leave?',
                    message: 'Your work will not be saved',
                    leave: 'Leave',
                    stay: 'Stay',
                  },
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [
        TakeoffPanelComponent,
        MEPFormTemplateDirective,
        SliderPanelComponent,
        MockComponent(TakeoffMeasureComponent),
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        FormGroupDirective,
      ],
      providers: [
        { provide: TakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: MepDialogService, useFactory: () => mepDialogService },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(TakeoffPanelComponent, {
        set: {
          providers: [
            {
              provide: TakeoffPanelFacade,
              useFactory: () => takeoffPanelFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

  beforeEach(() => {
    isTakeoffPanelOpenSubject.next(true);
  });

  const createSpyControl = () => {
    const control = new FormControl('');
    jest.spyOn(control, 'markAsTouched');
    jest.spyOn(control, 'markAsDirty');
    jest.spyOn(control, 'updateValueAndValidity');
    return control;
  };

  const setupFixtureWithControls = () => {
    const control = createSpyControl();
    const nestedControl = createSpyControl();

    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    component.takeoffPanelForm.addControl('direct', control);
    component.takeoffPanelForm.addControl('form', new FormGroup({ control: nestedControl }));

    return { fixture, component, controls: [control, nestedControl] };
  };

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('detailsTemplate', () => {
    it('should return the details template', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.mepTemplateDirectives = <any>[<any>{ templateName: 'details' }];

      const template = component.detailsTemplate;

      expect(template).toEqual(<any>{ templateName: 'details' });
    });
  });

  describe('footerTemplate', () => {
    it('should return the footer template', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.mepTemplateDirectives = <any>[<any>{ templateName: 'footer' }];

      const template = component.footerTemplate;

      expect(template).toEqual(<any>{ templateName: 'footer' });
    });

    it('should return undefined when no footer template exists', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.mepTemplateDirectives = <any>[<any>{ templateName: 'details' }];

      const template = component.footerTemplate;

      expect(template).toBeUndefined();
    });

    it('should render the footer action buttons when no footer template exists', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.mepTemplateDirectives = <any>[<any>{ templateName: 'details' }];

      fixture.detectChanges();

      const projectedFooter = fixture.debugElement.query(By.css('.panel-footer-template'));
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton'));
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      expect(projectedFooter).toBeNull();
      expect(cancelButton).toBeTruthy();
      expect(submitButton).toBeTruthy();
    });
  });

  describe('ngOnDestroy', () => {
    it('should publish an action that the panel has been destroyed', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const panelDestroyedSpy = jest.spyOn(takeoffPanelFacade, 'takeoffPanelDestroyed');
      const fixture = TestBed.createComponent(TakeoffPanelComponent);

      fixture.destroy();

      expect(panelDestroyedSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should subscribe to the status of if the panel should be open or closed', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = false;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(true);
    });

    it('should subscribe to cancel takeoff close the slider when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      cancelTakeoffSubject.next({});
      isTakeoffPanelOpenSubject.next(false);

      expect(component.isOpen).toEqual(false);
    });
  });

  describe('Panel Busy', () => {
    it('should busy the panel when the panel busy state changes', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      takeoffPanelFacade.isTakeoffPanelBusy$ = of(true);

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const sharedPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sharedPanel.showMepBusy).toEqual(true);
    });
  });

  describe('Close Button', () => {
    it('should pass showCloseBtn configuration to the slider panel', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.showCloseBtn = false;
      fixture.detectChanges();

      const sharedPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sharedPanel.showCloseBtn).toBe(false);
    });
  });

  describe('onPanelCloseClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'takeoffPanelClosed');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const sharedPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
      sharedPanel.close.emit();

      component.onPanelCloseClicked();
      isTakeoffPanelOpenSubject.next(false);

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'takeoffPanelCancelled');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;
      cancelButton.click();
      isTakeoffPanelOpenSubject.next(false);

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
    });

    describe('Confirm cancellation', () => {
      it('should show cancel confirmation dialog with translated text', () => {
        const mepDialogService = TestBed.inject(MepDialogService);

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        component.confirmCancelEnabled = true;
        fixture.detectChanges();

        component.onCancelButtonClicked();

        expect(mepDialogService.customDialog).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Leave?',
            message: 'Your work will not be saved',
            primaryButtonText: 'Leave',
            secondaryButtonText: 'Stay',
          })
        );
      });

      it('should cancel the panel when user confirms', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCancelled');

        const mepDialogService = TestBed.inject(MepDialogService);
        const afterClosedSubject = new Subject<boolean>();
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: afterClosedSubject.asObservable(),
        } as any);

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        component.confirmCancelEnabled = true;
        fixture.detectChanges();

        component.onCancelButtonClicked();
        afterClosedSubject.next(true);

        expect(takeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
      });

      it('should not cancel the panel when user declines', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCancelled');

        const mepDialogService = TestBed.inject(MepDialogService);
        const afterClosedSubject = new Subject<boolean>();
        jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
          afterClosed$: afterClosedSubject.asObservable(),
        } as any);

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        component.confirmCancelEnabled = true;
        fixture.detectChanges();

        component.onCancelButtonClicked();
        afterClosedSubject.next(false);

        expect(takeoffPanelFacade.takeoffPanelCancelled).not.toHaveBeenCalled();
      });
    });

    it('should not show the confirmation dialog when confirmCancelEnabled is false', () => {
      const mepDialogService = TestBed.inject(MepDialogService);
      jest.spyOn(mepDialogService, 'customDialog');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.confirmCancelEnabled = false;
      fixture.detectChanges();

      component.onCancelButtonClicked();

      expect(mepDialogService.customDialog).not.toHaveBeenCalled();
    });
  });

  describe('Commit Takeoff', () => {
    describe('linked measure commit request', () => {
      it('should request measure commit when measure is linked and not yet committed', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isMeasureLinked as any).set(true);
        (takeoffPanelFacade.isLinkedMeasureCommitted as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'requestMeasureCommit');

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();

        fixture.componentInstance.onCommitButtonClicked();

        expect(takeoffPanelFacade.requestMeasureCommit).toHaveBeenCalled();
      });

      it('should skip measure commit request when in edit mode', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isMeasureLinked as any).set(true);
        (takeoffPanelFacade.isLinkedMeasureCommitted as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'requestMeasureCommit');

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();

        activeTakeoffSubject.next({ id: '1', mode: TakeoffMode.Edit });
        fixture.componentInstance.onCommitButtonClicked();

        expect(takeoffPanelFacade.requestMeasureCommit).not.toHaveBeenCalled();
      });
    });

    describe('form validation on commit', () => {
      it('should commit and emit when form is valid', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isMeasureLinked as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommit');

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
        jest.spyOn(component.committed, 'emit');
        fixture.detectChanges();

        component.onCommitButtonClicked();

        expect(takeoffPanelFacade.takeoffPanelCommit).toHaveBeenCalled();
        expect(component.committed.emit).toHaveBeenCalled();
      });

      it('should emit the action but not commit when form is valid but commit was aborted', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isMeasureLinked as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommit');

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
        jest.spyOn(component.committed, 'emit');
        component.abortCommit = () => true;
        fixture.detectChanges();
        component.onCommitButtonClicked();

        expect(takeoffPanelFacade.takeoffPanelCommit).not.toHaveBeenCalled();
        expect(component.committed.emit).toHaveBeenCalled();
      });

      it('should revalidate all fields when form is invalid', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isMeasureLinked as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommit');

        const { fixture, component, controls } = setupFixtureWithControls();
        jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(false);
        jest.spyOn(component.committed, 'emit');
        fixture.detectChanges();

        component.onCommitButtonClicked();

        expect(takeoffPanelFacade.takeoffPanelCommit).not.toHaveBeenCalled();
        expect(component.committed.emit).not.toHaveBeenCalled();
        controls.forEach((control) => {
          expect(control.markAsTouched).toHaveBeenCalled();
          expect(control.markAsDirty).toHaveBeenCalled();
          expect(control.updateValueAndValidity).toHaveBeenCalled();
        });
      });
    });

    describe('linked measure commit completion', () => {
      it('should emit linkedMeasureCommitted when two-stage commit is enabled', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isTwoStageCommit as any).set(true);

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        jest.spyOn(component.linkedMeasureCommitted, 'emit');
        fixture.detectChanges();

        (takeoffPanelFacade.isLinkedMeasureCommitted as any).set(true);
        fixture.detectChanges();

        expect(component.linkedMeasureCommitted.emit).toHaveBeenCalled();
      });

      it('should validate and commit when two-stage commit is disabled', () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        (takeoffPanelFacade.isTwoStageCommit as any).set(false);
        jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommit');

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        const component = fixture.componentInstance;
        jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
        jest.spyOn(component.committed, 'emit');
        fixture.detectChanges();

        (takeoffPanelFacade.isLinkedMeasureCommitted as any).set(true);
        fixture.detectChanges();

        expect(takeoffPanelFacade.takeoffPanelCommit).toHaveBeenCalled();
        expect(component.committed.emit).toHaveBeenCalled();
      });
    });

    describe('commit button state', () => {
      const commitButtonQuery = (fixture: ComponentFixture<any>) =>
        fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      it('should be disabled when form status becomes INVALID', () => {
        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();
        fixture.componentInstance.takeoffPanelForm.setErrors(null);
        fixture.detectChanges();

        fixture.componentInstance.takeoffPanelForm.setErrors({});
        fixture.detectChanges();
        const commitButton = commitButtonQuery(fixture);

        expect(commitButton.disabled).toEqual(true);
      });

      it('should be enabled when form status becomes VALID', () => {
        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();

        fixture.componentInstance.takeoffPanelForm.setErrors(null);
        fixture.detectChanges();
        const commitButton = commitButtonQuery(fixture);

        expect(commitButton.disabled).toEqual(false);
      });

      it('should not change disabled state while form status is PENDING', () => {
        const statusChangeSubject = new BehaviorSubject<FormControlStatus>('VALID');
        const formBuilder = TestBed.inject(FormBuilder);
        const formGroup = MockService(FormGroup, { statusChanges: statusChangeSubject });
        jest.spyOn(formBuilder, 'group').mockReturnValue(formGroup);

        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();

        statusChangeSubject.next('PENDING');
        fixture.detectChanges();
        let commitButton = commitButtonQuery(fixture);

        expect(commitButton.disabled).toEqual(false);
      });
    });
  });

  describe('activeTakeoff$', () => {
    it('should mark form as untouched when initially setting up the component', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const activeTakeoffdSubject = new BehaviorSubject({ id: '123' } as ActiveTakeoff);
      takeoffPanelFacade.activeTakeoff$ = activeTakeoffdSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffPanelForm, 'markAsUntouched');
      fixture.detectChanges();

      expect(component.takeoffPanelForm.markAsUntouched).toHaveBeenCalledTimes(1);
    });

    it('should mark form as untouched when active takeoff Id is changed', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const activeTakeoffdSubject = new BehaviorSubject({ id: '123' } as ActiveTakeoff);
      takeoffPanelFacade.activeTakeoff$ = activeTakeoffdSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffPanelForm, 'markAsUntouched');
      fixture.detectChanges();

      activeTakeoffdSubject.next({ id: '456' } as ActiveTakeoff);

      expect(component.takeoffPanelForm.markAsUntouched).toHaveBeenCalledTimes(2);
    });

    it('should NOT mark form as untouched when active takeoff Id is identical', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const activeTakeoffdSubject = new BehaviorSubject({ id: '123' } as ActiveTakeoff);
      takeoffPanelFacade.activeTakeoff$ = activeTakeoffdSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffPanelForm, 'markAsUntouched');
      fixture.detectChanges();

      activeTakeoffdSubject.next({ id: '123' } as ActiveTakeoff);

      expect(component.takeoffPanelForm.markAsUntouched).toHaveBeenCalledTimes(1);
    });
  });

  describe('Takeoff Error', () => {
    it('should revalidate the form so that any async validation error messages will be displayed', () => {
      const { fixture, controls } = setupFixtureWithControls();
      fixture.detectChanges();

      takeoffErrorSubject.next({});

      controls.forEach((control) => {
        expect(control.markAsTouched).toHaveBeenCalled();
        expect(control.markAsDirty).toHaveBeenCalled();
        expect(control.updateValueAndValidity).toHaveBeenCalled();
      });
    });
  });

  describe('Takeoff Finished', () => {
    it('should close the panel and hide it when takeoff finishes', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.visible.set(true);
      fixture.detectChanges();

      takeoffFinishedSubject.next();

      expect(component.isOpen).toBe(false);
      expect(component.visible()).toBe(false);
    });
  });
});
