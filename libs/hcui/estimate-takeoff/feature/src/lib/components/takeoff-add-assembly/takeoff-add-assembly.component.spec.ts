import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { TakeoffAddAssemblyComponent } from './takeoff-add-assembly.component';

describe('TakeoffAddAssemblyComponent', () => {
  let component: TakeoffAddAssemblyComponent;
  let fixture: ComponentFixture<TakeoffAddAssemblyComponent>;

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    selectedLineItem$: of(),
    clearSelectedLineItem() {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffAddAssemblyComponent],
      providers: [{ provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub }],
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
