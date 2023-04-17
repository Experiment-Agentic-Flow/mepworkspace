/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxDataGridModule, DxLoadPanelModule } from 'devextreme-angular';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store, StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { SolutionListComponent } from './solution-list.component';
import { SolutionListMocks } from './solution-list.mocks';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { selectSolution } from '../+state/quick-connector-shell.actions';
import { NodeSolution } from '../util/element-model';

const initialState = {
  Solutions: {
    solutions: [],
    solutionsWithDescriptions: [],
    selectedSolution: null,
    showRetrievingSolutionsLoading: false
  },
};

describe('SolutionListComponent', () => {
  let component: SolutionListComponent;
  let fixture: ComponentFixture<SolutionListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SolutionListComponent],
      imports: [
        DxDataGridModule,
        DxLoadPanelModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        EffectsModule.forRoot([]),
        StoreModule.forRoot({}),
      ],
      providers: [
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
        {
          provide: 'discoveryApiUrl',
          useValue: '',
        },
        {
          provide: 'nsApiUrl',
          useValue: '',
        },
        provideMockStore({ initialState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SolutionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit method', () => {
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});
    (component as any).solutionsStore = {
      pipe() {
        return of(SolutionListMocks.solutionsList);
      },
      dispatch() {},
    };

    component.ngOnInit();
    expect(component.solutions.length).toEqual(2);
  });

  it('ngOnInit method - Direct connection', () => {
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});
    (component as any).solutionsStore = {
      pipe() {
        return of(SolutionListMocks.solutionsListDirectConnection);
      },
      dispatch() {},
    };

     component.ngOnInit();
    expect(component.solutions.length).toEqual(1);
    expect(component.solutions[0].uniqueArticleData[0].descriptionToDisplay).toEqual('directConnection');
  });

  it('selectItem when rowElement equals selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    component.selectedRowItem = { classList: list };
    const event = {
      rowElement: component.selectedRowItem,
    };
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).solutionsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem).toBeUndefined();
  });

  it('selectItem when rowElement not equal with selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;

    component.selectedRowItem = { classList: list };
    list.add('dx-row');
    const event = {
      rowElement: { classList: list },
    };
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'remove').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'add').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).solutionsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.remove).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.add).toHaveBeenCalledTimes(1);
  });

  it('selectItem when rowElement not equal with selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;

    component.selectedRowItem = { classList: list };
    list.add('dx-row');
    const event = {
      rowElement: { classList: list, sectionRowIndex: 0 },
      data: { uniqueArticleData: [{ descriptionToDisplay: 'description1' }, { descriptionToDisplay: 'description2' }] },
    };
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'remove').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'add').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).solutionsStore.dispatch).toHaveBeenCalledTimes(1);
    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.remove).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.add).toHaveBeenCalledTimes(1);
  });

  it('selectItem with selectedRowItem null', () => {
    component.selectedRowItem = null;
    const list = document.getElementById('gridContainer').classList;
    const event = {
      rowElement: {
        classList: list,
      },
    };
    spyOn((component as any).solutionsStore, 'dispatch').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).solutionsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList).toEqual(event.rowElement.classList);
  });

  [
    { scrollNumber: 0, aprinsicCallTimes: 0 },
    { scrollNumber: 20, aprinsicCallTimes: 0 },
    { scrollNumber: 1, aprinsicCallTimes: 1 },
  ].forEach((args) => {
    it('onScroll', () => {
      component.scrollCounter = args.scrollNumber;
      const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

      component.onScroll();

      expect(spy).toHaveBeenCalledTimes(args.aprinsicCallTimes);
    });
  });

  [
    { scrollNumber: 0, expectedScrollNumber: 1 },
    { scrollNumber: 20, expectedScrollNumber: 20 },
    { scrollNumber: 1, expectedScrollNumber: 1 },
  ].forEach((args) => {
    it('onScroll', () => {
      component.scrollCounter = args.scrollNumber;
      const event ={};
      component.preselectedSolution = true;
      component.onContentReady(event);

      expect(component.scrollCounter).toEqual(args.expectedScrollNumber);
    });
  });

  it('onContentReady - no row data', () => {
    const event ={
        component: {
          getKeyByRowIndex(key: any) {
            return undefined;
          }        
        }
    };

    component.preselectedSolution = false;
    component.onContentReady(event);

    expect(component.preselectedSolution).toBe(false);
  });

  it('onContentReady', () => {

    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch');

    const selectedSolution : NodeSolution = {
      nodeSolutionJson: 'dummy-node',
      uniqueArticleData: undefined
    }

    const event ={
        component: {
          getKeyByRowIndex(key: any) {
            return selectedSolution;
          },
          getRowElement(index: number) {
            return [{ classList: { add(cssClass: string) {} } }];
          }      
        }
    };

    component.preselectedSolution = false;
    component.onContentReady(event);

    expect(component.preselectedSolution).toBe(true);
    expect(dispatchSpy).toHaveBeenCalledWith(selectSolution({
      selectedSolution: selectedSolution
    }))
  });

});
