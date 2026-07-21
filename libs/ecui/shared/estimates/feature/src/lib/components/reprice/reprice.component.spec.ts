import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CostDto, CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostItem, Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { of } from 'rxjs';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { RepriceComponent } from './reprice.component';
import { RepriceMode } from './helpers/reprice-mode';

describe('RepriceComponent', () => {
  let component: RepriceComponent;
  let fixture: ComponentFixture<RepriceComponent>;
  const results: ItemDto[] = [];
  let item = new ItemDto();
  item.id = 'CLItemId';
  item.costs = { 'Labor@East': new CostDto() };
  item.costs['Labor@East'].costCenterId = 'CostcenterID';
  item.costs['Labor@East'].conversion = 8;
  results.push(item);

  beforeEach(async () => {
    const costLibraryItemServiceStub = <any>{
      getItemsByIds() {
        return of(results);
      },
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [RepriceComponent],
      providers: [
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RepriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onSelectAll', () => {
    it('should set selectAll to true and clearAll to false when called', () => {
      component.clearAll = true;
      component.onSelectAll();
      expect(component.selectAll).toBe(true);
      expect(component.clearAll).toBe(false);
    });
  });

  describe('onClearAll', () => {
    it('should set clearAll to true and selectAll to false when called', () => {
      component.selectAll = true;
      component.onClearAll();
      expect(component.selectAll).toBe(false);
      expect(component.clearAll).toBe(true);
    });
  });

  describe('onSelectedFieldIds', () => {
    it('should reset selection flags and update fieldNames when fields are selected', () => {
      component.selectAll = true;
      component.clearAll = true;
      component.onSelectedFieldIds(['a', 'b']);
      expect(component.selectAll).toBe(false);
      expect(component.clearAll).toBe(false);
      expect(component.fieldNames).toEqual(['a', 'b']);
    });
  });

  describe('onApply', () => {
    it('should emit close with reprice details when applied', () => {
      component.fieldNames = ['costItemsByCode.Labor.rate'];
      component.costCenterId = 'CostcenterID';
      component.libraryId = 'LibraryID';
      const spyEmit = jest.spyOn(component.close, 'emit');
      component.onApply();
      expect(spyEmit).toHaveBeenCalledWith({
        repriceDetails: expect.objectContaining({
          fieldNames: ['costItemsByCode.Labor.rate'],
          costCenterId: 'CostcenterID',
          libraryId: 'LibraryID',
          originalCLId: 'Original_CL_ID',
          toShowSnackBar: true,
        }),
      });
    });
  });

  describe('focusout', () => {
    it('should focusout', () => {
      // COVERAGE_ONLY
      component.init({ repriceMode: RepriceMode[0], costLibraries: [], selectedFields: ['a'] });
      component.focusout();
      expect(component.searchTextLogic.errorCode).toBe('');
    });
  });

  describe('onClose', () => {
    it('should emit close without reprice details when cancelled', () => {
      const spyEmit = jest.spyOn(component.close, 'emit');
      component.onClose();
      expect(spyEmit).toHaveBeenCalledTimes(1);
      expect(spyEmit.mock.calls[0].length).toBe(0);
    });
  });

  describe('displayCategories', () => {
    it('should return empty array when repriceItemDisplayCategories is not set', () => {
      component.setReprice = undefined;
      expect(component.displayCategories).toEqual([]);
    });

    it('should return the display categories when repriceItemDisplayCategories is set', () => {
      const category = new DisplayCategory('categoryName', 'iconName');
      component.setReprice = category;
      expect(component.displayCategories).toBeTruthy();
      expect(component.displayCategories as any).toBe(category);
    });
  });

  describe('rightIcon', () => {
    it('should return empty string when search text is empty', () => {
      expect(component.rightIcon).toBe('');
    });

    it('should return cancel when search text has a value', () => {
      component.searchTextLogic.value = 'abc';
      expect(component.rightIcon).toBe('cancel');
    });
  });

  describe('clearAndFocus', () => {
    it('should clear search text and reset rightIcon to empty when called', () => {
      component.searchTextLogic.value = 'abc';
      expect(component.rightIcon).toBe('cancel');
      component.clearAndFocus();
      expect(component.searchTextLogic.value).toBe('');
      expect(component.rightIcon).toBe('');
    });
  });

  describe('onSearchedCount', () => {
    it('should clear errorCode when count is greater than zero and search has a value', () => {
      component.searchTextLogic.value = 'a';
      component.onSearchedCount(1);
      expect(component.searchTextLogic.errorCode).toBe('');
    });

    it('should set errorCode to noMatchesFound when search has a value but count is zero', () => {
      component.searchTextLogic.value = 'a';
      component.onSearchedCount(0);
      expect(component.searchTextLogic.errorCode).toBe('noMatchesFound');
    });
  });

  describe('estimateCostLibraryChanged', () => {
    it('should parse and set libraryId and costCenterId from the event string', () => {
      component.estimateCostLibraryChanged('myLibraryId@MyCostCenterId');
      expect(component.libraryId).toBe('myLibraryId');
      expect(component.costCenterId).toBe('MyCostCenterId');
    });
  });
});
