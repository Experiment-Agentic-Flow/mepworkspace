import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TypicalsApiService } from './typicals-api.service';
import { TypicalsFacade } from '@hcworkspace/hcui/takeoff/typicals/data-access';
import { of } from 'rxjs';
import { TypicalsService } from '@hcworkspace/hcui/takeoff/typicals/data-access';

describe('TypicalsApiService', () => {
  let typicalsFacade: TypicalsFacade;
  let typicalsService: TypicalsService;

  beforeEach(() => {
    typicalsFacade = MockService(TypicalsFacade, {
      isTypicalSuccessfullyCreated$: of(false),
      getTypicalDefinition: jest.fn(),
      resetTypical: jest.fn(),
      addItemsToTypical: jest.fn(),
    });

    typicalsService = MockService(TypicalsService, {
      getTypicalDefinition: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        TypicalsApiService,
        { provide: TypicalsFacade, useValue: typicalsFacade },
        { provide: TypicalsService, useValue: typicalsService },
      ],
    });
  });

  describe('isTypicalSuccessfullyCreated$', () => {
    it('should provide the value of isTypicalSuccessfullyCreated', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.isTypicalSuccessfullyCreated$).toBe(typicalsFacade.isTypicalSuccessfullyCreated$);
    });
  });

  describe('editTypicalSuccess$', () => {
    it('should provide the value of editTypicalSuccess$', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.editTypicalSuccess$).toBe(typicalsFacade.editTypicalSuccess$);
    });
  });

  describe('addItemsToTypicalSuccess$', () => {
    it('should provide the value of addItemsToTypicalSuccess$', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.addItemsToTypicalSuccess$).toBe(typicalsFacade.addItemsToTypicalSuccess$);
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

  describe('getTypicalRowDetails', () => {
    it('should call the getTypicalDefinition from the typicals service', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      const typicalsService = TestBed.inject(TypicalsService);

      typicalsApi.getTypicalRowDetails('estimateId', 'id');

      expect(typicalsService.getTypicalDefinition).toHaveBeenCalledWith('estimateId', 'id');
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

  describe('addItemsToTypical', () => {
    it('should call the addItemsToTypical from typicals facade', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      const typicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsApi.addItemsToTypical('typicalHeaderId', ['typicalDefinitionId1', 'typicalDefinitionId2']);

      expect(typicalsFacade.addItemsToTypical).toHaveBeenCalledWith('typicalHeaderId', [
        'typicalDefinitionId1',
        'typicalDefinitionId2',
      ]);
    });
  });
});
