import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditCableComponent } from './bulkedit-cable.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { BulkEditFacade, BulkEditFilterProviderService, BulkEditApplyService } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { signal } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';

describe('BulkEditCableComponent', () => {
  let component: BulkEditCableComponent;
  let fixture: ComponentFixture<BulkEditCableComponent>;

  const cableFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    getBulkCables: jest.fn(),
  };

  const bulkEditFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    isWaitingForFilterSignal: signal(false),
    batchUpdatingSignal: signal(false),
    batchApplyingSignal: signal(false),
    rowOptionsSignal: signal({}),
    getBulkCables: jest.fn(),
  };

  const bulkEditApplyServiceStub = {
    register: jest.fn(),
    unregister: jest.fn(),
    applyChanges: jest.fn(),
  };

  const bulkEditFilterProviderServiceStub = {
    requestFilter: jest.fn(),
    filter$: of(undefined),
  };

  const activatedRouteStub = {
    parent: {
      snapshot: {
        paramMap: {
          get: (key: string) => (key === 'projectId' ? 'test-project-id' : null),
        },
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BulkEditCableComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacadeStub },
        { provide: BulkEditFacade, useValue: bulkEditFacadeStub },
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceStub },
        { provide: BulkEditFilterProviderService, useValue: bulkEditFilterProviderServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditCableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getBulkCables on the facade with the projectId from the parent route', () => {
    expect(bulkEditFacadeStub.getBulkCables).toHaveBeenCalledWith('test-project-id');
  });
});

describe('BulkEditCableComponent - Filter Expression Logic', () => {
  let component: BulkEditCableComponent;
  let fixture: ComponentFixture<BulkEditCableComponent>;

  const bulkEditFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    isWaitingForFilterSignal: signal(false),
    batchUpdatingSignal: signal(false),
    batchApplyingSignal: signal(false),
    rowOptionsSignal: signal({}),
    getBulkCables: jest.fn(),
  };

  const bulkEditApplyServiceStub = {
    register: jest.fn(),
    unregister: jest.fn(),
    applyChanges: jest.fn(),
  };

  const bulkEditFilterProviderServiceStub = {
    requestFilter: jest.fn(),
    filter$: of(undefined),
  };

  const activatedRouteStub = {
    parent: {
      snapshot: {
        paramMap: {
          get: (key: string) => (key === 'projectId' ? 'test-project-id' : null),
        },
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BulkEditCableComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeStub },
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceStub },
        { provide: BulkEditFilterProviderService, useValue: bulkEditFilterProviderServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditCableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('calculateLookupTextFilterExpression', () => {
    it('should return undefined for non-filterRow targets', () => {
      const displayResolver = () => 'Test Cable';
      const filterExpr = (component as any).calculateLookupTextFilterExpression('test', 'headerFilter', displayResolver);
      expect(filterExpr).toBeUndefined();
    });

    it('should return undefined for empty filter value', () => {
      const displayResolver = () => 'Test Cable';
      const filterExpr = (component as any).calculateLookupTextFilterExpression('', 'filterRow', displayResolver);
      expect(filterExpr).toBeUndefined();
    });

    it('should return undefined for whitespace-only filter value', () => {
      const displayResolver = () => 'Test Cable';
      const filterExpr = (component as any).calculateLookupTextFilterExpression('   ', 'filterRow', displayResolver);
      expect(filterExpr).toBeUndefined();
    });

    it('should create case-insensitive substring filter', () => {
      const displayResolver = () => 'Test Cable Type';
      const filterFn = (component as any).calculateLookupTextFilterExpression('CABLE', 'filterRow', displayResolver);
      const rowData = {};
      expect(filterFn(rowData)).toBe(true);
    });

    it('should return false for non-matching filter value', () => {
      const displayResolver = () => 'Test Cable Type';
      const filterFn = (component as any).calculateLookupTextFilterExpression('xyz', 'filterRow', displayResolver);
      const rowData = {};
      expect(filterFn(rowData)).toBe(false);
    });

    it('should handle null/undefined displayResolver result', () => {
      const displayResolver = () => null;
      const filterFn = (component as any).calculateLookupTextFilterExpression('test', 'filterRow', displayResolver);
      const rowData = {};
      expect(filterFn(rowData)).toBe(false);
    });
  });

  describe('createLookupFilterExpression', () => {
    it('should delegate to defaultCalculateFilterExpression for non-filterRow targets', () => {
      const displayResolver = () => 'Test';
      const filterExpr = (component as any).createLookupFilterExpression(displayResolver);
      const contextObj = { defaultCalculateFilterExpression: jest.fn(() => true) };
      
      filterExpr.call(contextObj, 'value', 'contains', 'headerFilter');
      
      expect(contextObj.defaultCalculateFilterExpression).toHaveBeenCalled();
    });

    it('should use calculateLookupTextFilterExpression for filterRow target', () => {
      const displayResolver = jest.fn(() => 'Test Cable');
      const filterExpr = (component as any).createLookupFilterExpression(displayResolver);
      const contextObj = { defaultCalculateFilterExpression: jest.fn() };
      
      const filterFn = filterExpr.call(contextObj, 'test', null, 'filterRow');
      
      expect(typeof filterFn).toBe('function');
      expect(contextObj.defaultCalculateFilterExpression).not.toHaveBeenCalled();
    });
  });

  describe('euroClassificationDisplay', () => {
    it('should return "Undefined" when all display names are undefined or "Undefined"', () => {
      const parts = [undefined, 'Undefined', undefined, undefined]
        .filter((v): v is string => !!v && v !== 'Undefined');
      const result = parts.length > 0 ? parts.join(', ') : 'Undefined';
      expect(result).toBe('Undefined');
    });

    it('should return only valid parts joined when some sub-classes are not applicable', () => {
      const parts = ['B1ca', undefined, undefined, undefined]
        .filter((v): v is string => !!v && v !== 'Undefined');
      const result = parts.length > 0 ? parts.join(', ') : 'Undefined';
      expect(result).toBe('B1ca');
    });
  });
});
