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
import { AddFittingTabFacade } from '../../+state/add-fitting-tab/add-fitting-tab-facade';
import { of } from 'rxjs';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';

const initialState = {
  toolItemGroups: toolGroupsData,
};
describe('AddFittingTabComponent', () => {
  let component: AddFittingTabComponent;
  let fixture: ComponentFixture<AddFittingTabComponent>;
  let store: Store<ToolBeltState>;
  let facade= <AddFittingTabFacade> { };
  facade.getTreeViewRootDirectory = jest.fn();
  facade.initializeRootPath = jest.fn();
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingTabComponent, CurateSearchComponent],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: facade },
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
    const spy1 = jest.spyOn(component.addFittingTabFacade, 'initializeRootPath');
    const spy2 = jest.spyOn(component.addFittingTabFacade, 'getTreeViewRootDirectory');
    component.ngOnInit();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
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
