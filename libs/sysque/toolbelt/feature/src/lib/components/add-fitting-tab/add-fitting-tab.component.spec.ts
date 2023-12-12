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

  
  it('should start with Curate-Search tab', () => {
    expect(component.activeTab).toBe('Curate Search');
    
  });

  it('should change to Tree-View tab', () => {
    component.onTabChange({detail: 'Tree View'});
    expect(component.activeTab).toBe('Tree View');
    
  });


  it('should containt curate search component', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('hcworkspace-curate-search')).toBeTruthy();
    
  });

  it('should not containt curate search component', () => {
    component.onTabChange({detail: 'Tree View'});
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('hcworkspace-fitting-tree-view')).toBeTruthy();
    
  });

  it('should dispatch InitializeRootPath init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeRootPath());
  });
 
});
