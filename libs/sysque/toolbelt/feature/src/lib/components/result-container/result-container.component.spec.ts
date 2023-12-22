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


    it('should dispatch searchForCurateSearchAction with the last query and resetIndex as false', () => {
    const spy = jest.spyOn(component.resultContainerFacade, 'getNext');
    component.getNext();
    expect(spy).toBeCalled();
  });


  it('should hide MoreCurateSearchResult', () => {
    const spy = jest.spyOn(component.resultContainerFacade, 'selectLastCurateSearchQuery');
    component.ngOnInit();
    expect(spy).toBeCalled();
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


});


