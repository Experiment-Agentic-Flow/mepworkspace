import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { TypicalContextMenuComponent } from './typical-context-menu.component';

describe('TypicalContextMenuComponent', () => {
  let component: TypicalContextMenuComponent;
  let fixture: ComponentFixture<TypicalContextMenuComponent>;
  let mockDataSource: jest.Mocked<DataSource>;

  beforeEach(async () => {
    const mockTypicalsService = MockService(TypicalsService);
    const mockTypicalsApi = MockService(TypicalsApi);

    await TestBed.configureTestingModule({
      imports: [TypicalContextMenuComponent],
      providers: [
        { provide: TypicalsService, useValue: mockTypicalsService },
        { provide: TypicalsApi, useValue: mockTypicalsApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TypicalContextMenuComponent);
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

  describe('ngOnInit', () => {
    it('should initialize existingTypicalItems with data source configuration', () => {
      const mockTypicalsService = TestBed.inject(TypicalsService) as jest.Mocked<TypicalsService>;
      const mockConfiguredDataSource = { load: jest.fn() } as any;
      mockTypicalsService.getDataSourceConfiguration = jest.fn().mockReturnValue(mockConfiguredDataSource);

      component.ngOnInit();

      expect(mockTypicalsService.getDataSourceConfiguration).toHaveBeenCalledWith(undefined);
      expect(component.existingTypicalItems).toBe(mockConfiguredDataSource);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should load data and trigger change detection when existingTypicalItems is defined', fakeAsync(() => {
      component.existingTypicalItems = mockDataSource;
      const cdrSpy = jest.spyOn(component['cdr'], 'detectChanges');
      
      component.ngAfterViewInit();
      tick();

      expect(mockDataSource.load).toHaveBeenCalled();
      expect(cdrSpy).toHaveBeenCalled();
    }));

    it('should not error when existingTypicalItems is undefined', async () => {
      component.existingTypicalItems = undefined;

      await expect(async () => {
        await component.ngAfterViewInit();
      }).not.toThrow();
    });
  });

  describe('onItemClick', () => {
    it('should call addItemsToTypical with typical id and itemIdsToAdd', () => {
      const mockTypicalsApi = TestBed.inject(TypicalsApi) as jest.Mocked<TypicalsApi>;
      mockTypicalsApi.addItemsToTypical = jest.fn();
      
      component.itemIdsToAdd = ['item1', 'item2', 'item3'];
      const event = {
        itemData: { id: 123, name: 'Test Typical' },
      };

      component.onItemClick(event);

      expect(mockTypicalsApi.addItemsToTypical).toHaveBeenCalledWith('123', ['item1', 'item2', 'item3']);
    });
  });

  describe('onCreateTypicalClick', () => {
    it('should emit createNewTypical event', () => {
      const emitSpy = jest.spyOn(component.createNewTypical, 'emit');

      component.onCreateTypicalClick();

      expect(emitSpy).toHaveBeenCalledWith();
    });
  });
});
