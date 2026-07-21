/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CurateSearchComponent } from './curate-search.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ToolBeltState } from '../../../+state/tool-belt.reducer';
import { toolGroupsData } from '../../../../../../data-access/src/lib/domain/data/tool-items.data';
import { CurateSearchVm } from '../../../models/curate-search-vm';
import { CurateSearchFacade } from '../../../+state/curate-search/curate-search-facade';
import { of } from 'rxjs';
import { CURATE_SEARCH_FACADE_TOKEN } from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/curate-search-facade-interface';
import { SysqueSelectBoxComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';
import { DxButtonComponent, DxTooltipComponent } from 'devextreme-angular';

const initialState = {
  toolItemGroups: toolGroupsData,
};

describe('CurateSearchComponent', () => {
  let component: CurateSearchComponent;
  let fixture: ComponentFixture<CurateSearchComponent>;
  let store: Store<ToolBeltState>;
  let facade = <CurateSearchFacade>{};
  facade.getCreateSearchOptions = jest.fn().mockReturnValue(of([]));
  facade.updateSelectorForResult = jest.fn().mockReturnValue(of([]));
  facade.getCreateSearchOptions = jest.fn().mockReturnValue(of([]));
  facade.updateSelectorForResult = jest.fn().mockReturnValue(of([]));
  facade.notifySearchFor = jest.fn();
  facade.showRequestNewContent = jest.fn();
  facade.getLocalStorage = jest.fn().mockReturnValue('test');
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    getStorage: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CurateSearchComponent,
        MockComponent(SysqueSelectBoxComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(DxButtonComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: CURATE_SEARCH_FACADE_TOKEN, useValue: facade },
        { provide: LocalStorageService, useValue: mockLocalStorageService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(CurateSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set default values for component properties', () => {
    expect(component.isSearchButtonDisabled).toBe(true);
    expect(component.showClearButton).toBe(true);
  });

  it('should set curateSearchVm on component initialization', () => {
    expect(component.curateSearchVm).toBeDefined();
  });

  it('should update curateSearchVm onValueChanged', () => {
    component.curateSearchVm = new CurateSearchVm();
    component.onValueChanged({ value: 'test' }, [{ name: 'test', id: 'id' }], 'manufacturerID');
    expect(component.curateSearchVm.manufacturerID).toBe('id');
  });

  it('should update value onUpdateSearchValue', () => {
    component.onUpdateSearchValue('test');
    expect(component.curateSearchVm.searchWords).toBe('test');
  });

  it('should set value of search button visibility', () => {
    component.onUpdateSearchValue('test');
    expect(component.isSearchButtonDisabled).toBeFalsy();
  });

  it('should have value of vm', () => {
    component.onUpdateSearchValue('test');
    const mockState = {
      systemList: [{ unitType: 'mockUnitType' }],
    };
    jest.spyOn(mockLocalStorageService, 'getStorage').mockReturnValue(mockState);
    component.onSearchClick();
    expect(component.curateSearchVm.searchWords).toBe('test');
  });

  it('should dispatch showAddFittingResultPanelAction', () => {
    const spy = jest.spyOn(component.curateSearchFacade, 'notifySearchFor');
    const mockState = {
      systemList: [{ unitType: 'mockUnitType' }],
    };
    jest.spyOn(mockLocalStorageService, 'getStorage').mockReturnValue(mockState);
    component.onSearchClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should set curateSearchOptions on component initialization', () => {
    // Arrange
    const spy = jest.spyOn(component.curateSearchFacade, 'showRequestNewContent');

    // Act
    component.onRequestNewContent();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should return true if release version is valid', () => {
    // Arrange
    component.releaseVersion = '11.4.2';

    // Act
    const result = component.isReleaseVersionValid();

    // Assert
    expect(result).toBeTruthy();
  });
});
