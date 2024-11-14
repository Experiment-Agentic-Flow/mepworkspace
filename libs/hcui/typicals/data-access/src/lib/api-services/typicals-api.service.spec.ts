import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TypicalsApiService } from './typicals-api.service';
import { TypicalsFacade } from '../+state/typicals.facade';
import { of } from 'rxjs';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('TypicalsApiService', () => {
  let typicalsFacade: TypicalsFacade;
  let selectedItemsSignalService: SelectedItemsSignalService;

  beforeEach(() => {
    typicalsFacade = MockService(TypicalsFacade, {
      isTypicalSuccessfullyCreated$: of(false),
      getTypicalDefinition: jest.fn(),
      resetTypical: jest.fn(),
    });

    selectedItemsSignalService = MockService(SelectedItemsSignalService, {      
      setSelectedItems: jest.fn(),
      getSelectedItems: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        TypicalsApiService,
        { provide: TypicalsFacade, useValue: typicalsFacade },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService }
      ],
    });
  });

  describe('isTypicalSuccessfullyCreated$', () => {
    it('should provide the value of isTypicalSuccessfullyCreated', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.isTypicalSuccessfullyCreated$).toBe(typicalsFacade.isTypicalSuccessfullyCreated$);
    });
  });

  describe('itemsSuccesfullyAddedToTypical$', () => {
    it('should provide the value of itemsSuccesfullyAddedToTypical', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.itemsSuccesfullyAddedToTypical$).toBe(typicalsFacade.itemsSuccesfullyAddedToTypical$);
    });
  });

  describe('getTypicalDefinition', () => {
    it('should call the getTypicalDefinition from typicals facade', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      const typicalsFacade = TestBed.inject(TypicalsFacade);

      typicalsApi.getTypicalDefinition('estimateId', 'id');

      expect(typicalsFacade.getTypicalDefinition).toHaveBeenCalledWith('estimateId', 'id');
    });
  });

  it('should provide the value of isTypicalSuccessfullyUpdated', () => {
    const typicalsApi = TestBed.inject(TypicalsApiService);
    expect(typicalsApi.isTypicalSuccessfullyUpdated$).toBe(typicalsFacade.isTypicalSuccessfullyUpdated$);
  });

  it('should call the resetTypical from typicals facade', () => {
    const typicalsApi = TestBed.inject(TypicalsApiService);
    const typicalsFacade = TestBed.inject(TypicalsFacade);

    typicalsApi.resetTypical();

    expect(typicalsFacade.resetTypical).toHaveBeenCalled();
  });

  it('should call the getSelectedItems from selectedItemsSignalService', () => {
    const typicalsApi = TestBed.inject(TypicalsApiService);
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    typicalsApi.getSelectedItems();

    expect(selectedItemsSignalService.getSelectedItems).toHaveBeenCalled();
  });

  it('should call the setSelectedItems from selectedItemsSignalService', () => {
    const typicalsApi = TestBed.inject(TypicalsApiService);
    const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);

    const items = [{ id: '1' } as EstimateLineItem];
    typicalsApi.setSelectedItems(items);

    expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith(items);
  });
});
