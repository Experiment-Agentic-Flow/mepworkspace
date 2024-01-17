import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ResultContainerComponent } from './result-container.component';
import { CommonModule } from '@angular/common';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { Store } from '@ngrx/store';
import { BehaviorSubject, of } from 'rxjs';
import { ResultContainerFacade } from '../../+state/result-container/result-container-facade';
import { RESULT_CONTAINER_FACADE_TOKEN } from '../../../../../../../../libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';
import { ResultInformation } from '../../models/result-information';
import { GlobalConstants } from '../../constants/global-constants';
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

  let facade= <ResultContainerFacade> { };
  facade.getNext = jest.fn().mockReturnValue(of([]));
  facade.selectCurateSearchResult = jest.fn().mockReturnValue(of([]));
  facade.selectLastCurateSearchQuery = jest.fn().mockReturnValue(of(new CurateSearchVm()));
  facade.selectTreeVewResult = jest.fn().mockReturnValue(of([]));
  facade.notifySelectorChange$ = new BehaviorSubject("");
  facade.result$ = of([]);
  facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of(''));
  facade.getLocalStorageItem = jest.fn().mockReturnValue('');


  beforeEach( () => {
     TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent,],
      imports: [DxSelectBoxModule, CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
      providers: [
        { provide: RESULT_CONTAINER_FACADE_TOKEN, useValue: facade },
      
      ],
      
    }).compileComponents();
  });
    beforeEach(() => {
  
      fixture = TestBed.createComponent(ResultContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

  

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should log the text of itemData when itemClick is called', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    const mockEvent = {
      itemData: {
        text: 'test'
      }
    };
  
    component.itemClick(mockEvent);
  
    expect(consoleSpy).toHaveBeenCalledWith('test');
  });


  it('should subscribe to localStorage updates on init', () => {
    const spy = jest.spyOn(component, 'subscribeToLocalStorageUpdates');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should subscribe to lastCurateSearchQuery on init', () => {
    const spy = jest.spyOn(component, 'subscribeToLastCurateSearchQuery');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should subscribe to selector changes on init', () => {
    const spy = jest.spyOn(component, 'subscribeToSelectorChanges');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should handle resultLength update when subscribeToLocalStorageUpdates is called', () => {
    const handleResultLengthUpdateSpy = jest.spyOn(component, 'handleResultLengthUpdate');
    facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('resultLength'));
    component.subscribeToLocalStorageUpdates();
    expect(handleResultLengthUpdateSpy).toHaveBeenCalled();
  });
  
  it('should handle resultState update when subscribeToLocalStorageUpdates is called', () => {
    const handleResultStateUpdateSpy = jest.spyOn(component, 'handleResultStateUpdate');
    facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('resultState'));
    component.subscribeToLocalStorageUpdates();
    expect(handleResultStateUpdateSpy).toHaveBeenCalled();
  });
  
  it('should update lastCurateSearchQuery when subscribeToLastCurateSearchQuery is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    facade.selectLastCurateSearchQuery = jest.fn().mockReturnValue(of(lastCurateSearchQuery));
    component.subscribeToLastCurateSearchQuery();
    expect(component.lastCurateSearchQuery).toEqual(lastCurateSearchQuery);
  });
  
  it('should update resultInformation when subscribeToSelectorChanges is called', () => {
    const resultInformation = [new ResultInformation()];
    facade.result$ = of(resultInformation);
    component.subscribeToSelectorChanges();
    expect(component.resultInformation).toEqual(resultInformation);
  });

  it('should dispatch searchForCurateSearchAction with the last query and resetIndex as false', () => {
    const spy = jest.spyOn(component.resultContainerFacade, 'getNext');
    component.getNext();
    expect(spy).toBeCalled();
  });

  it('should update resultInformation when notifySelectorChange$ emits SELECTED_TAB_CURATE_SEARCH', () => {
    const testResultInformation = [new ResultInformation()];
    facade.selectCurateSearchResult = jest.fn().mockReturnValue(of(testResultInformation));
    facade.notifySelectorChange$.next(GlobalConstants.SELECTED_TAB_CURATE_SEARCH);
    component.ngOnInit();
    expect(component.resultInformation).toEqual(testResultInformation);
  });
  
  it('should clear resultInformation when notifySelectorChange$ emits SELECTED_TAB_TREE_VIEW', () => {
    facade.notifySelectorChange$.next(GlobalConstants.SELECTED_TAB_TREE_VIEW);
    component.ngOnInit();
    expect(component.resultInformation).toEqual([]);
  });

});


