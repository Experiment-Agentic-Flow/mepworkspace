import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { TakeoffPanelComponent } from './takeoff-panel.component';
import { QuantityTakeoffItemDetailsFacade, QuantityTakeoffPanelFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AddTakeoffItemDetailsComponent } from '../add-takeoff-item-details/add-takeoff-item-details.component';
import { AddTakeoffItemQuantitiesComponent } from '../add-takeoff-item-quantities/add-takeoff-item-quantities.component';

describe('TakeoffPanelComponent', () => {
  const commitTakeoffSubject = new Subject<any>();
  const cancelTakeoffSubject = new Subject<any>();
  const initialState = {  };

  beforeEach(waitForAsync(() => {
    const takeoffPanelFacade = MockService(QuantityTakeoffPanelFacade, {
      isQuantityTakeoffPanelOpen$: of(true),
      commitQuantityTakeoff$: commitTakeoffSubject.asObservable(),
      cancelQuantityTakeoff$: cancelTakeoffSubject.asObservable(),
    });

    const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
      isItemDescriptionUniqueError$: of(false),
      quantityTakeoffItemDetails$: of(null),
      takeoffItemDescription$: of("test"),
      takeoffItemTypeUpdated$: of(QuantityTakeoffItemType.Manual),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        MockComponent(AddTakeoffItemDetailsComponent),
        MockComponent(AddTakeoffItemQuantitiesComponent),
        FormGroupDirective,
      ],
      providers: [
        { provide: QuantityTakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockStore({ initialState }),
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },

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


  describe('ngOnDestroy', () => {
    it('should publish an action that the panel has been destroyed', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      const panelDestroyedSpy = spyOn(takeoffPanelFacade, 'quantityTakeoffPanelDestroyed');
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

  describe('onPanelCloseClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      spyOn(takeoffPanelFacade, 'quantityTakeoffPanelClosed');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const sharedPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
      sharedPanel.close.emit();

      component.onPanelCloseClick();

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.quantityTakeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCancelled');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.quantityTakeoffPanelCancelled).toHaveBeenCalled();
    });
  });

  describe('onFormSubmit', () => {
    it('should emit an event that the panel has been comitted', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component.takeoffComitted, 'emit');

      component.onFormSubmit();

      expect(component.takeoffComitted.emit).toHaveBeenCalled();
    });

    it('should dispatch an action that the panel has been committed', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCommitted');

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;

      component.onFormSubmit();

      expect(takeoffPanelFacade.quantityTakeoffPanelCommitted).toHaveBeenCalled();
    });   
  });

  describe('onItemTypeChange',()=>{
    it('should show Quantities section only on clicking Window or Pipe Fitting Item Type',()=>{
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showTakeoffQuantitiesSection).toBeFalsy();

      component.onItemTypeChange(QuantityTakeoffItemType.Window);
      expect(component.showTakeoffQuantitiesSection).toBeTruthy();

      component.onItemTypeChange(QuantityTakeoffItemType.Manual);
      expect(component.showTakeoffQuantitiesSection).toBeFalsy();

      component.onItemTypeChange('PipeFitting');
      expect(component.showTakeoffQuantitiesSection).toBeTruthy();
    })
  })
});
