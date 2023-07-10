import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { TakeoffMeasureComponent } from '../takeoff-measure/takeoff-measure.component';
import { TakeoffPanelComponent } from './takeoff-panel.component';

describe('TakeoffPanelComponent', () => {
  const commitTakeoffSubject = new Subject<any>();
  const cancelTakeoffSubject = new Subject<any>();
  const activeTakeoffSubject = new Subject<any>();
  const takeoffErrorSubject = new Subject<any>();

  beforeEach(waitForAsync(() => {
    const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpen$: of(true),
      commitTakeoff$: commitTakeoffSubject.asObservable(),
      cancelTakeoff$: cancelTakeoffSubject.asObservable(),
      activeTakeoff$: activeTakeoffSubject.asObservable(),
    });

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { takeoffError$: of(undefined) });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockComponent(TakeoffMeasureComponent),
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        MockComponent(WbsExtendedSelectionComponent),
        FormGroupDirective,
      ],
      providers: [
        { provide: TakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('priceLaborDetailsTemplate', () => {
    it('should return the priceLaborDetails template', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.mepTemplateDirectives = <any>[<any>{ templateName: 'priceLaborDetails' }];

      const template = component.priceLaborDetailsTemplate;

      expect(template).toEqual(<any>{ templateName: 'priceLaborDetails' });
    });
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

  describe('WBS', () => {
    let fixture;
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffPanelComponent);
      fixture.detectChanges();
    };

    describe('Selection', () => {
      it('should show WBS extended selection dropdown', () => {
        setupFixture();

        const wbsExtendedSelection = fixture.debugElement.query(By.directive(WbsExtendedSelectionComponent));

        expect(wbsExtendedSelection).not.toBeNull();
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should publish an action that the panel has been destroyed', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const panelDestroyedSpy = spyOn(takeoffPanelFacade, 'takeoffPanelDestroyed');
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

    it('should subscribe to commit takeoff and submit the form when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.formGroupRef = <any>{ onSubmit() {} };
      const onSubmitSpy = spyOn(component.formGroupRef, 'onSubmit');

      commitTakeoffSubject.next();

      expect(onSubmitSpy).toHaveBeenCalled();
    });

    it('should subscribe to cancel takeoff close the slider when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      cancelTakeoffSubject.next();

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

        expect(sharedPanel.showMepBusy).toBeTrue();
    });
  });

  describe('onPanelCloseClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      spyOn(takeoffPanelFacade, 'takeoffPanelClosed');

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
      spyOn(takeoffPanelFacade, 'takeoffPanelCancelled');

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

  describe('onFormSubmit', () => {
    it('should emit an event that the panel has been comitted', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffPanelForm,"markAllAsTouched");
      spyOn(component.committed, 'emit');

      component.onFormSubmit();

      expect(component.committed.emit).toHaveBeenCalled();
      expect(component.takeoffPanelForm.markAllAsTouched).toHaveBeenCalled();
    });

    it('should dispatch an action that the panel has been committed', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      spyOn(takeoffPanelFacade, 'takeoffPanelCommitted');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffPanelForm,"markAllAsTouched");

      component.onFormSubmit();

      expect(takeoffPanelFacade.takeoffPanelCommitted).toHaveBeenCalled();
      expect(component.takeoffPanelForm.markAllAsTouched).toHaveBeenCalled();
    });
  });

  describe('activeTakeoff$', () => {
    it('should mark form as untouched when initially setting up the component', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const activeTakeoffdSubject = new BehaviorSubject({ id: '123' } as ActiveTakeoff);
      takeoffPanelFacade.activeTakeoff$ = activeTakeoffdSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffPanelForm, 'markAsUntouched');
      fixture.detectChanges();

      expect(component.takeoffPanelForm.markAsUntouched).toHaveBeenCalledTimes(1);
    });

    it('should mark form as untouched when active takeoff Id is changed', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      const activeTakeoffdSubject = new BehaviorSubject({ id: '123' } as ActiveTakeoff);
      takeoffPanelFacade.activeTakeoff$ = activeTakeoffdSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffPanelForm, 'markAsUntouched');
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
      spyOn(component.takeoffPanelForm, 'markAsUntouched');
      fixture.detectChanges();

      activeTakeoffdSubject.next({ id: '123' } as ActiveTakeoff);

      expect(component.takeoffPanelForm.markAsUntouched).toHaveBeenCalledTimes(1);
    });
  });

  describe('Form validation', () => {
    it('should revalidate the form when a takeoff error occurs', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.takeoffError$ = takeoffErrorSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffPanelForm, 'updateValueAndValidity');
      fixture.detectChanges();

      expect(component.takeoffPanelForm.updateValueAndValidity).toHaveBeenCalled();
    });
  });
});
