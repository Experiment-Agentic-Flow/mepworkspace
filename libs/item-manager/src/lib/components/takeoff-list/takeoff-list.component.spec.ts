import { async, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { TakeoffListComponent } from './takeoff-list.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';

describe('TakeoffListComponent', () => {

  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
  };

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() { return {}; },
    getActiveLang() { return "" },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule]
    })
      .compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should reorder items when dragged', () => {
    const fixture = TestBed.createComponent(TakeoffListComponent);
    const component = fixture.componentInstance;
    component.items = <any> [
      { id: '1', name: 'One' },
      { id: '2', name: 'Two' }
    ];

    const treelist = {
      getVisibleRows: () => {
        return [
          { node: { data: { id: '1', name: 'One' } } },
          { node: { data: { id: '2', name: 'Two' } } }
        ]
      },
      getNodeByKey: (id: string) => {
        switch (id) {
          case '1':
            return { data: { id: '1', name: 'One' } };
          case '2':
            return { data: { id: '2', name: 'Two' } };
        }
      }
    }

    // Drag 2nd item to top of list
    const e = {
      component: treelist,
      itemData: { id: '2', name: 'Two' },
      toIndex: 0
    }
    component.onDragChange(e);
    component.onReorder(e);

    expect(component.items[0].id).toEqual('2');
  });

  it('should set the current active area to Takeoff List', () => {
    const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
    itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');
    TestBed.createComponent(TakeoffListComponent);

    expect(itemManagerFacadeStub.setSelectedArea).toHaveBeenCalledWith({ id: '', isItemList: false, type: AreaType.TakeoffList});
  });
});
