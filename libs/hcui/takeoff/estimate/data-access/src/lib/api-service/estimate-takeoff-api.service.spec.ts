import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { MockService } from 'ng-mocks';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { of } from 'rxjs';
import { EstimateTakeoffApiService } from './estimate-takeoff-api.service';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { signal } from '@angular/core';

describe('EstimateTakeoffApiService', () => {
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let selectedItemsSignalService: SelectedItemsSignalService;

  beforeEach(() => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      linkAnnotation$: of({
        selectedLineItemId: '1',
        itemDescription: 'test',
        lineItemType: AnnotationGroupType.areaTakeoff,
      }),
      toggleTakeoff$: of({ toggleTakeoff: true }),
      isAssemblyReplaced: signal(false), 
      isLineItemReplaced$: of(),
      selectedLineItem$: of(),
    });


    selectedItemsSignalService = MockService(SelectedItemsSignalService, {      
      setSelectedItems: jest.fn(),
      getSelectedItems: jest.fn(),
      deleteSelectedItems: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffApiService, 
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService }],
    });
  });

  describe('linkAnnotation$', () => {
    it('should return the selected line item id, item description and line item type', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.linkAnnotation$).toBe(estimateTakeoffFacade.linkAnnotation$);
    });
  });

  describe('toggleTakeoff$', () => {
    it('should return the toggle takeoff status', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.toggleTakeoff$).toBe(estimateTakeoffFacade.toggleTakeoff$);
    });
  });  

  it('should call the getSelectedItems from selectedItemsSignalService', () => {
    const api = TestBed.inject(EstimateTakeoffApiService);
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    api.getSelectedItems();

    expect(selectedItemsSignalService.getSelectedItems).toHaveBeenCalled();
  });

  it('should call the setSelectedItems from selectedItemsSignalService', () => {
    const api = TestBed.inject(EstimateTakeoffApiService);
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    const items = [{ id: '1' } as EstimateLineItem];
    api.setSelectedItems(items);

    expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith(items);
  });

  it('should call the deleteSelectedItems from selectedItemsSignalService', () => {
    const api = TestBed.inject(EstimateTakeoffApiService);
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    const deleteItemIds = ['1', '2'];
    api.deleteSelectedItems(deleteItemIds);

    expect(selectedItemsSignalService.deleteSelectedItems).toHaveBeenCalledWith(deleteItemIds);
  });

   it('should set isAssemblyReplaced', () => {
     const api = TestBed.inject(EstimateTakeoffApiService);
     expect(api.isAssemblyReplaced).toBe(estimateTakeoffFacade.isAssemblyReplaced);
   });

   describe('isLineItemReplaced$', () => {
     it('should return the isLineItemReplaced$ observable from the facade', () => {
       const api = TestBed.inject(EstimateTakeoffApiService);
       expect(api.isLineItemReplaced$).toBe(estimateTakeoffFacade.isLineItemReplaced$);
     });
    });

    describe('selectedLineItem$', () => {
      it('should return the selectedLineItem$ observable from the facade', () => {
        const api = TestBed.inject(EstimateTakeoffApiService);
        expect(api.selectedLineItem$).toBe(estimateTakeoffFacade.selectedLineItem$);
      });
    });

});
