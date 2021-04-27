import { async, TestBed, tick, fakeAsync, flush } from '@angular/core/testing';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { TakeoffListComponent } from './takeoff-list.component';
import { AreaType, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ActivatedRoute } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('TakeoffListComponent', () => {

  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    takeoffLists$: of([
      {
        id: "takeoff_1",
        name: "takeoff list 1"
      },
      {
        id: "takeoff_2",
        name: "takeoff list 2"
      }
    ]),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    setHeader(header: string) {},
    setBreadcrumbs(breadcrumbs: string) { }
  };

  const activatedRouteMock = <any>{
    paramMap: of({
      get() { }
    })
  }

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() { return {}; },
    translate(item){ return item},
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
        { provide: ActivatedRoute, useValue: activatedRouteMock }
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
    const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
    itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');
    TestBed.createComponent(TakeoffListComponent);

    expect(itemManagerFacadeStub.setSelectedArea).toHaveBeenCalledWith({ id: '', isItemList: false, type: AreaType.TakeoffList});
  });
  describe('Constructor', () => {

    it('should call populateNavItems with the id passed in from the route and the takeoff list from state', fakeAsync(() => {

      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of(
        {
          get(param) {
            if (param === 'id') {
              return 'takeofflist_123456';
            }
            return '';
          }
        });

      const fixture = TestBed.createComponent(TakeoffListComponent);
      const component = fixture.componentInstance;
      component.populateNavItems = jasmine.createSpy('populateNavItems');
      fixture.detectChanges();
      flush();

      expect(component.populateNavItems)
        .toHaveBeenCalledWith([{id: "takeoff_1", name: "takeoff list 1" }, { id: "takeoff_2", name: "takeoff list 2"}  ],'takeofflist_123456');
    }));

  });

  describe('populateNavItems', () => {

    it('should call itemManagerFacade.setHeader passing in the name ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(TakeoffListComponent);
      const component = fixture.componentInstance;

      component.populateNavItems([],"1");

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('');

      }));

      it('should call itemManagerFacade.setBreadcrumbs passing in an array of breadcrumbs ', fakeAsync(() => {
        const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

        itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

        const fixture = TestBed.createComponent(TakeoffListComponent);
        const component = fixture.componentInstance;

        component.populateNavItems([
          {id: "ID1", description: "Takeoff List 1", industry: DiscriminatorIndustry.Electrical},
          {id: "ID2", description: "Takeoff List 2", industry: DiscriminatorIndustry.Mechanical},
          {id: "ID3", description: "Takeoff List 3", industry: DiscriminatorIndustry.Electrical},
        ],"ID2");


        expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
          {name: "itemManager.takeoffLists", path: '/mycontent/takeofflists' },
          { name: 'Takeoff List 2', path: '' }
        ]);
      }));

      it('should call itemManagerFacade.setBreadcrumbs passing in only the Takeoff url and name if teh selectedId is not in the takeofflists array', fakeAsync(() => {
        const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

        itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

        const fixture = TestBed.createComponent(TakeoffListComponent);
        const component = fixture.componentInstance;

        component.populateNavItems([
          {id: "ID1", description: "Takeoff List 1", industry: DiscriminatorIndustry.Electrical},
          {id: "ID2", description: "Takeoff List 2", industry: DiscriminatorIndustry.Mechanical},
          {id: "ID3", description: "Takeoff List 3", industry: DiscriminatorIndustry.Electrical},
        ],"ID4");


        expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
          {name: "itemManager.takeoffLists", path: '/mycontent/takeofflists' }
        ]);
      }));
  });

});
