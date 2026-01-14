import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { TypicalSelectionBaseDirective } from './typical-selection-base-directive.component';

// Unmock to access actual implementation
jest.unmock('./typical-selection-base-directive.component');

@Component({
  selector: 'mep-test-typical',
  template: '',
  standalone: true,
})
class TestTypicalComponent extends TypicalSelectionBaseDirective {}

describe('TypicalSelectionBaseDirective', () => {
  let component: TestTypicalComponent;
  let mockTypicalsService: TypicalsService;
  let mockTypicalsApi: TypicalsApi;
  let mockDataSource: jest.Mocked<DataSource>;

  beforeEach(async () => {
    mockTypicalsService = MockService(TypicalsService, {
      getDataSourceConfiguration() {},
    });
    mockTypicalsApi = MockService(TypicalsApi, {
      addItemsToTypical() {},
    });

    await TestBed.configureTestingModule({
      imports: [TestTypicalComponent],
      providers: [
        { provide: TypicalsService, useValue: mockTypicalsService },
        { provide: TypicalsApi, useValue: mockTypicalsApi },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestTypicalComponent);
    component = fixture.componentInstance;

    mockDataSource = {
      load: jest.fn().mockResolvedValue([]),
    } as any;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input/Output properties', () => {
    it('should have itemIdsToAdd input initialized as empty array', () => {
      expect(component.itemIdsToAdd).toEqual([]);
    });

    it('should emit createNewTypical event', (done) => {
      component.createNewTypical.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.createNewTypical.emit();
    });
  });

  describe('loadTypicals', () => {
    [
      {
        scenario: 'without existing DataSource',
        existingDataSource: undefined,
        expectedArg: undefined,
      },
      {
        scenario: 'with existing DataSource',
        existingDataSource: mockDataSource,
        expectedArg: mockDataSource,
      },
    ].forEach(({ scenario, existingDataSource, expectedArg }) => {
      it(`should call getDataSourceConfiguration and update existingTypicalItems ${scenario}`, () => {
        if (existingDataSource) {
          component.existingTypicalItems = existingDataSource;
        }

        const expectedDataSource = {} as DataSource;
        jest.spyOn(mockTypicalsService, 'getDataSourceConfiguration').mockImplementation(() => expectedDataSource);

        component['loadTypicals']();

        expect(mockTypicalsService.getDataSourceConfiguration).toHaveBeenCalledWith(expectedArg);
        expect(component.existingTypicalItems).toBe(expectedDataSource);
      });
    });
  });

  describe('handleItemClick', () => {
    [
      {
        scenario: 'with numeric id and multiple items',
        itemData: { id: 123, name: 'Test Typical' },
        itemIdsToAdd: ['item1', 'item2'],
        expectedTypicalId: '123',
      },
      {
        scenario: 'with numeric id and empty items',
        itemData: { id: 456 },
        itemIdsToAdd: [],
        expectedTypicalId: '456',
      },
      {
        scenario: 'with string id',
        itemData: { id: '789' },
        itemIdsToAdd: ['a', 'b'],
        expectedTypicalId: '789',
      },
      {
        scenario: 'with current itemIdsToAdd from component',
        itemData: { id: 1 },
        itemIdsToAdd: ['test1', 'test2', 'test3'],
        expectedTypicalId: '1',
      },
    ].forEach(({ scenario, itemData, itemIdsToAdd, expectedTypicalId }) => {
      it(`should transform item data into consistent format ${scenario}`, () => {
        component.itemIdsToAdd = itemIdsToAdd;

        const result = component['handleItemClick'](itemData);

        expect(result.typicalId).toBe(expectedTypicalId);
        expect(typeof result.typicalId).toBe('string');
        expect(result.itemIds).toBe(itemIdsToAdd);
        expect(result.itemIds).toEqual(itemIdsToAdd);
      });
    });
  });

  describe('onTypicalSelected', () => {
    it('should call typicalsApiService.addItemsToTypical with correct parameters', () => {
      const typicalId = '123';
      const itemIds = ['item1', 'item2'];
      const addItemsToTypicalSpy = jest
        .spyOn(mockTypicalsApi, 'addItemsToTypical')
        .mockImplementation(() => Promise.resolve());

      component['onTypicalSelected'](typicalId, itemIds);

      expect(addItemsToTypicalSpy).toHaveBeenCalledWith(typicalId, itemIds);
      expect(addItemsToTypicalSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle empty itemIds array', () => {
      const typicalId = '456';
      const itemIds: string[] = [];
      const addItemsToTypicalSpy = jest
        .spyOn(mockTypicalsApi, 'addItemsToTypical')
        .mockImplementation(() => Promise.resolve());

      component['onTypicalSelected'](typicalId, itemIds);

      expect(addItemsToTypicalSpy).toHaveBeenCalledWith(typicalId, []);
    });

    it('should handle multiple items', () => {
      const typicalId = '789';
      const itemIds = ['a', 'b', 'c', 'd', 'e'];
      const addItemsToTypicalSpy = jest
        .spyOn(mockTypicalsApi, 'addItemsToTypical')
        .mockImplementation(() => Promise.resolve());

      component['onTypicalSelected'](typicalId, itemIds);

      expect(addItemsToTypicalSpy).toHaveBeenCalledWith(typicalId, itemIds);
    });
  });
});
