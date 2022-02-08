import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TakeoffAddAssemblyComponent } from './takeoff-add-assembly.component';
import { SpinnerDirective } from '@hcworkspace/shared/ui';

describe('TakeoffAddAssemblyComponent', () => {
  let component: TakeoffAddAssemblyComponent;
  let fixture: ComponentFixture<TakeoffAddAssemblyComponent>;

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    selectedLineItem$: of(),
    clearSelectedLineItem() {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffAddAssemblyComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set isOpen to false if an item is not selected and the slider is open', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(null);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.estimateLineItem = selectedLineItem;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(false);
    });

    it('isOpenChange should emit isOpen if an item is not selected and the slider is open', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(null);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.estimateLineItem = selectedLineItem;
      const isOpenChangeSpy = spyOn(component.isOpenChange, 'emit');
      fixture.detectChanges();

      expect(isOpenChangeSpy).toHaveBeenCalledWith(false);
      expect(isOpenChangeSpy).toHaveBeenCalledTimes(1);
    });

    it('should set showBusy to false if an item is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showBusy).toEqual(false);
    });

    it('should set estimateLineItem to the selected item if an item is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.estimateLineItem).toEqual(selectedLineItem);
    });
  });

  describe('onPanelClosed', () => {
    it('should set isOpen to false', () => {
      component.isOpen = true;
      component.onPanelClosed();
      expect(component.isOpen).toEqual(false);
    });

    it('isOpenChange should emit false', () => {
      const isOpenChangeSpy = spyOn(component.isOpenChange, 'emit');
      component.onPanelClosed();
      expect(isOpenChangeSpy).toHaveBeenCalledWith(false);
      expect(isOpenChangeSpy).toHaveBeenCalledTimes(1);
    });

    it('should call clearSelectedLineItem from EstimateTakeoffFacade', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const clearSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
      component.onPanelClosed();
      expect(clearSelectedLineItemSpy).toHaveBeenCalledTimes(1);
    });

    it('takeoffCancelled should emit', () => {
      const takeoffCancelledSpy = spyOn(component.takeoffCancelled, 'emit');
      component.onPanelClosed();
      expect(takeoffCancelledSpy).toHaveBeenCalledTimes(1);
    });
  });
});
