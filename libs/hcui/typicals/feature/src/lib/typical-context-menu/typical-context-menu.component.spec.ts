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

    // Setup mock data source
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
    it('should call loadTypicals from base class', () => {
      component.ngOnInit();

      expect(component['loadTypicals']).toHaveBeenCalled();
    });
  });

  describe('ngAfterViewInit', () => {
    it('should load data and trigger change detection when existingTypicalItems is defined', fakeAsync(() => {
      component.existingTypicalItems = mockDataSource;

      // Spying directly on the component's internal property ensures we capture the call
      // regardless of how or when the instance was injected, preventing reference mismatches.
      const cdrSpy = jest.spyOn((component as any).cdr, 'detectChanges');
      component.ngAfterViewInit();
      expect(mockDataSource.load).toHaveBeenCalled();
      tick();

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
    it('should delegate to base class methods handleItemClick and onTypicalSelected', () => {
      const event = {
        itemData: { id: '1', name: 'Test Typical' },
      };

      component.onItemClick(event);

      expect(component['handleItemClick']).toHaveBeenCalledWith(event.itemData);
      expect(component['onTypicalSelected']).toHaveBeenCalledWith('123', ['item1', 'item2']);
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
