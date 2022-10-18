import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostDto, CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostItem, Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { of } from 'rxjs';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';

import { RepriceComponent } from './reprice.component';
import { RepriceMode } from './helpers/reprice-mode';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { MatIcon, MatIconModule } from '@angular/material/icon';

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
      imports: [MatIconModule],
      declarations: [RepriceComponent],
      providers: [{ provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub }],
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RepriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnChanges();
    expect(component.costLibraries).toBeDefined();

    component.costLibraries[0].id = '1';
    component.originalCLId = '1';
    component.ngOnChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should select all', () => {
    component.onSelectAll();
    expect(component.selectAll).toBeTruthy();
    expect(component.clearAll).toBeFalsy();
  });

  it('should clear all', () => {
    component.onClearAll();
    expect(component.selectAll).toBeFalsy();
    expect(component.clearAll).toBeTruthy();
  });

  it('selected field', () => {
    component.onSelectedFieldIds(['a']);
    expect(component.selectAll).toBeFalsy();
    expect(component.clearAll).toBeFalsy();
  });

  it('should work reprice', () => {
    component.setReprice = undefined;
    expect(component.displayCategories).toEqual([]);

    component.setReprice = new DisplayCategory('categoryName', 'iconName');
    expect(component.displayCategories).toBeDefined();
    expect(component.rightIcon).toBe('');

    const spyEmit = spyOn(component.close, 'emit');
    component.onClose();
    expect(spyEmit).toHaveBeenCalled();

    component.searchTextLogic.value = 'a';
    expect(component.rightIcon).toBe('cancel');
    component.clearAndFocus();
    expect(component.rightIcon).toBe('');

    component.searchTextLogic.value = 'a';
    component.onSearchedCount(1);
    expect(component.searchTextLogic.errorCode).toBe('');

    component.searchTextLogic.value = 'a';
    component.onSearchedCount(0);
    expect(component.searchTextLogic.errorCode).toBe('noMatchesFound');

    const event = 'libraryId@CostCenterId';
    component.estimateCostLibraryChanged(event);
    expect(component.libraryId).toBe(event.split('@')[0]);
    expect(component.costCenterId).toBe(event.split('@')[1]);
  });

  it('should apply repricing', () => {
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    component.fieldNames =[];
    component.fieldNames.push('costItemsByCode.Labor.rate');
    component.costCenterId = 'CostcenterID';
    component.libraryId = 'LibraryID';
    const spyEmit = spyOn(component.close, 'emit');
    component.onApply();
    expect(spyEmit).toHaveBeenCalled();
  });
  it('should focusout', () => {
    component.init({repriceMode:RepriceMode[0],selectedFields:['a']})
    component.focusout()
    expect(component.searchTextLogic.errorCode).toBe('');
  });
});
