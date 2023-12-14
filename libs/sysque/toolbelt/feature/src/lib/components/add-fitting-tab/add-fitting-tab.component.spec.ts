import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddFittingTabComponent } from './add-fitting-tab.component';
import { CurateSearchComponent } from './curate-search/curate-search.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxSelectBoxModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { toolGroupsData } from '../../../../../data-access/src/lib/domain/data/tool-items.data';
import { InitializeRootPath } from '../../+state/toolbelt.actions';
import { FittingTreeViewComponent } from './fitting-tree-view/fitting-tree-view.component';

const initialState = {
  toolItemGroups: toolGroupsData,
};
describe('AddFittingTabComponent', () => {
  let component: AddFittingTabComponent;
  let fixture: ComponentFixture<AddFittingTabComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingTabComponent, CurateSearchComponent],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
      ]
    }).compileComponents();

  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AddFittingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  

  it('should dispatch InitializeRootPath init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeRootPath());
  });

  it('should have two items by default', () => {
    expect(component.content.length).toEqual(2);
  });

  it('should have CurateSearchComponent as the first item', () => {
    expect(component.content[0].component).toEqual(CurateSearchComponent);
    expect(component.content[0].name).toEqual('Curate Search');
    expect(component.content[0].inputs).toBeNull();
  });

  it('should have FittingTreeViewComponent as the second item', () => {
    expect(component.content[1].component).toEqual(FittingTreeViewComponent);
    expect(component.content[1].name).toEqual('Tree View');
    expect(component.content[1].inputs).toBeNull();
  });
 
});
