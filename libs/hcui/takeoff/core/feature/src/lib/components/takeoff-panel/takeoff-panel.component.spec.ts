import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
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
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { TakeoffMeasureComponent } from '../takeoff-measure/takeoff-measure.component';
import { TakeoffPanelComponent } from './takeoff-panel.component';
import { signal } from '@angular/core';

describe('TakeoffPanelComponent', () => {
  const commitTakeoffSubject = new Subject<any>();
  const cancelTakeoffSubject = new Subject<any>();
  const activeTakeoffSubject = new Subject<any>();
  const takeoffErrorSubject = new Subject<any>();

  beforeEach(async () => {
    const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpen$: of(true),
      commitTakeoff$: commitTakeoffSubject.asObservable(),
      cancelTakeoff$: cancelTakeoffSubject.asObservable(),
      activeTakeoff$: activeTakeoffSubject.asObservable(),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffError$: takeoffErrorSubject.asObservable(),
      graphicalTakeoff: signal(true),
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
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockComponent(TakeoffMeasureComponent),
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        FormGroupDirective,
      ],
      providers: [
        { provide: TakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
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

  beforeEach(() => {});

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

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
    });
  });

  describe('Commit Takeoff', () => {
    const commitActions = [
      (component: TakeoffPanelComponent) => component.onCommitButtonClicked(),
      (component) => commitTakeoffSubject.next({}),
    ];
    commitActions.forEach((commitAction) => {
      describe('Form valid', () => {
        it('should not emit committed event when graphicalTakeoff signal is true', () => {
          const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
          jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommitted');

          const fixture = TestBed.createComponent(TakeoffPanelComponent);
          const component = fixture.componentInstance;
          jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
          jest.spyOn(component.committed, 'emit');

          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.graphicalTakeoff.set(true);
          fixture.detectChanges();

          component.onCommitButtonClicked();

          expect(takeoffPanelFacade.takeoffPanelCommitted).toHaveBeenCalled();
          expect(component.committed.emit).not.toHaveBeenCalled();
        });

        it('should call takeoffPanelBusy when commitTakeoff$ emits and form is valid', () => {
          const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
          jest.spyOn(takeoffPanelFacade, 'takeoffPanelBusy');

          const fixture = TestBed.createComponent(TakeoffPanelComponent);
          const component = fixture.componentInstance;
          jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
          jest.spyOn(component.committed, 'emit');
          fixture.detectChanges();

          const annotationGroups = [{ id: '123', name: 'Test Group' }];
          commitTakeoffSubject.next(annotationGroups);

          expect(takeoffPanelFacade.takeoffPanelBusy).toHaveBeenCalled();
          expect(component.committed.emit).toHaveBeenCalledWith(annotationGroups);
        });

        it('should emit committed event when graphicalTakeoff signal is false', () => {
          const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
          jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommitted');

          const fixture = TestBed.createComponent(TakeoffPanelComponent);
          const component = fixture.componentInstance;
          jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(true);
          jest.spyOn(component.committed, 'emit');

          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.graphicalTakeoff.set(false);
          fixture.detectChanges();

          component.onCommitButtonClicked();

          expect(takeoffPanelFacade.takeoffPanelCommitted).toHaveBeenCalled();
          expect(component.committed.emit).toHaveBeenCalled();
        });
      });

      describe('Form invalid', () => {
        it('should NOT notify that the panel has been committed', () => {
          const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
          jest.spyOn(takeoffPanelFacade, 'takeoffPanelCommitted');

          const fixture = TestBed.createComponent(TakeoffPanelComponent);
          const component = fixture.componentInstance;
          jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(false);

          jest.spyOn(component.committed, 'emit');

          commitAction(component);

          expect(component.committed.emit).not.toHaveBeenCalled();
          expect(takeoffPanelFacade.takeoffPanelCommitted).not.toHaveBeenCalled();
        });

        it('should revalidate the entire form so that any validation error messages will be displayed', () => {
          const { fixture, component, controls } = setupFixtureWithControls();
          fixture.detectChanges();
          jest.spyOn(component.takeoffPanelForm, 'valid', 'get').mockReturnValue(false);

          commitAction(component);

          controls.forEach((control) => {
            expect(control.markAsTouched).toHaveBeenCalled();
            expect(control.markAsDirty).toHaveBeenCalled();
            expect(control.updateValueAndValidity).toHaveBeenCalled();
          });
        });
      });
    });

    describe('Commit Button ', () => {
      const commitButtonQuery = (fixture) =>
        fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      it(`should be disabled when the form status becomes INVALID`, () => {
        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();
        fixture.componentInstance.takeoffPanelForm.setErrors(null);
        fixture.detectChanges();

        fixture.componentInstance.takeoffPanelForm.setErrors({});
        fixture.detectChanges();
        const commitButton = commitButtonQuery(fixture);

        expect(commitButton.disabled).toEqual(true);
      });

      it(`should be enabled when the form status becomes VALID`, () => {
        const fixture = TestBed.createComponent(TakeoffPanelComponent);
        fixture.detectChanges();

        fixture.componentInstance.takeoffPanelForm.setErrors(null);
        fixture.detectChanges();
        const commitButton = commitButtonQuery(fixture);

        expect(commitButton.disabled).toEqual(false);
      });

      it(`should NOT change disabled state while the form status is PENDING`, () => {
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
});
