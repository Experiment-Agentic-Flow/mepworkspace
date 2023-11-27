import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ResultContainerComponent } from './result-container.component';
import { CommonModule } from '@angular/common';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
const initialState = {
  curateSearchResult:[],
  lastCurateSearchResult:{},
  curateSearchLastIndex: 0,
  hideGetMoreCurateSearchResult: true,
  lastCurateSearchQuery:new CurateSearchVm(),
  curateSearchOptions:{
    groups:[],
    installTypes: [],
    manufacturers: [],
    productTypes: [],
    subProductTypes:[],
  }
};

describe('ResultContainerComponent', () => {
  let component: ResultContainerComponent;
  let fixture: ComponentFixture<ResultContainerComponent>;
  let store: Store;
  beforeEach( () => {
     TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent,],
      imports: [DxSelectBoxModule, CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
          selectors: [
            { selector: 'selectCurateSearchResult', value: [] },
            { selector: 'selectLastCurateSearchQuery', value: new CurateSearchVm() },
            { selector: 'selectHideGetMoreCurateSearchResult', value: false },
          ]
        }),
      ]
    }).compileComponents();
  });
    beforeEach(() => {
      store = TestBed.inject(Store);
      fixture = TestBed.createComponent(ResultContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

  

  it('should create', () => {
    expect(component).toBeTruthy();
  });


    it('should dispatch searchForCurateSearchAction with the last query and resetIndex as false', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.getNext();
    expect(dispatchSpy).nthCalledWith(1,{"query": undefined, "resetIndex": false, "type": "[Curate Search] Curate search action"});
    expect(dispatchSpy).nthCalledWith(2,{"mode": true, "type": "[Toolbelt] Set Add Fitting Panel"});
  });


  it('should hide MoreCurateSearchResult', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(true));
    component.ngOnInit();
    expect(component.hideGetMoreCurateSearchResult).toBeTruthy();
  });



it('should close the subs', () => {
  component.ngOnDestroy();
  expect(component.hideGetMoreCurateSearchResultSub$.closed).toBeTruthy();
  expect(component.resultInformationSub$.closed).toBeTruthy();
});
});


