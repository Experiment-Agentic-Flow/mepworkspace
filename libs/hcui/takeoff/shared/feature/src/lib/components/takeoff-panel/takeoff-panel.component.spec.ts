import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { TakeoffMeasureComponent } from '../takeoff-measure/takeoff-measure.component';
import { TakeoffPanelComponent } from './takeoff-panel.component';

describe('TakeoffPanelComponent', () => {
  const commitTakeoffSubject = new Subject<any>();
  const cancelTakeoffSubject = new Subject<any>();

  const sharedTakeoffPanelFacade = MockService(TakeoffPanelFacade, {
    isTakeoffPanelOpen$: of(true),
    commitTakeoff$: commitTakeoffSubject.asObservable(),
    cancelTakeoff$: cancelTakeoffSubject.asObservable(),
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockComponent(TakeoffMeasureComponent),
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        FormGroupDirective,
      ],
      providers: [
        { provide: TakeoffPanelFacade, useFactory: () => sharedTakeoffPanelFacade },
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

    it('should subscribe to cancel takeoff close the slider and hide the busy indicator when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.showBusy = true;
      component.isOpen = true;
      fixture.detectChanges();

      cancelTakeoffSubject.next();

      expect(component.showBusy).toEqual(false);
      expect(component.isOpen).toEqual(false);
    });
  });

  describe('onPanelCloseClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade, 'takeoffPanelCancelled').and.returnValue();
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state and emit cancel clicked event', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;

      component.onCancelButtonClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade, 'takeoffPanelCancelled').and.returnValue();
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state and emit cancel clicked event', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;

      component.onCancelButtonClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
    });
  });

  describe('Cancel button pressed', () => {
    it('should call onCancelButtonClicked', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onCancelButtonClicked');
      fixture.detectChanges();
      component.isOpen = true;
      component.showBusy = false;
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;

      cancelButton.click();

      expect(component.onCancelButtonClicked).toHaveBeenCalled();
    });
  });

  describe('onFormSubmit', () => {
    it('should log form submitted to the console ', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(console, 'log');

      component.onFormSubmit();

      expect(console.log).toHaveBeenCalledWith('Form Submitted');
    });
  });
});
