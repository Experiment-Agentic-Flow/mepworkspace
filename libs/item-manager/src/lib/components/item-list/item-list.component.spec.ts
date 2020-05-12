import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ItemManagerListComponent } from './item-list.component';
import { of } from 'rxjs';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { FormsModule } from "@angular/forms";
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { AreaType } from '../../models/area-type';
import { Origin, ItemManagerObject } from '../../models/item-manager.model';

describe('ItemManagerListComponent', () => {
  let component: ItemManagerListComponent;
  let fixture: ComponentFixture<ItemManagerListComponent>;

  const activatedRouteMock = <any>{
    snapshot:{
      paramMap: {
        get() { }
      }
    }
  };

  const mockFolderInfo = <ItemManagerObject>{
    id: "mock",
    name: "Mock Folder",
    childFolders: [
      {
        id: "mockitem1",
        name: "Mock Item List 1",
        isItemList: true,
        sortOrder: 1
      },
    ],
    parentFolders: [
      {
        id: "mock",
        name: "Mock Folder",
        isItemList: false
      },
      {
        id: "mock parent",
        name: "Mock Parent",
        isItemList: false
      },
      {
        id: "mock root",
        name: "Mock Root",
        isItemList: false
      }
    ]
  };


  const regionServiceStub = <any> {
    region$: of('UK')
  }
  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    selectedItemFilter$: of({}),
    selectedItemFilters$: of([]),
    partList$: of([]),
    activeArea$: of({}),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    loadItemList() {},
    setHeader(header: string) {},
    setBreadcrumbs(breadcrumbs: string) { }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WjGridModule, FormsModule, RouterModule.forRoot([])],
      declarations: [ItemManagerListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub},
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
  describe('Constructor', () => {
    it('should set the activeArea object setting the id to the id  passed from the activeRoute', () => {
     
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.get(ActivatedRoute);
      activatedRouteSub.snapshot.paramMap.get = 
      (param) => { 
        if (param === 'listId') {
          return 'LIS_123456';
        }
        return '';    
      }

      itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.activeArea).toEqual({ id: 'LIS_123456', isItemList: true, type: AreaType.ItemLists})
      
    });

    it('should set the activeArea in state setting the id to the id  passed from the activeRoute', () => {
     
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.get(ActivatedRoute);
      activatedRouteSub.snapshot.paramMap.get = 
      (param) => { 
        if (param === 'listId') {
          return 'LIS_123456';
        }
        return '';    
      }

      itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');

      TestBed.createComponent(ItemManagerListComponent);
            
      expect(itemManagerFacadeStub.setSelectedArea).toHaveBeenCalledWith({ id: 'LIS_123456', isItemList: true, type: AreaType.ItemLists});
    });

    it('should call populateNavItems with currentFolderInfo', fakeAsync(()  => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
          
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.populateNavItems = jasmine.createSpy('populateNavItems');

      fixture.detectChanges();
      component.currentFolderInfo$.subscribe(() =>{
        tick(10);
        expect(component.populateNavItems).toHaveBeenCalledWith(mockFolderInfo);
      });
    }));
  });

  describe('NgAfterViewInit', () => {
    it('should call loaditemlist in the itemManagerFacade with the activeAreaId', () => {
     
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.get(ActivatedRoute);
      activatedRouteSub.snapshot.paramMap.get = 
      (param) => { 
        if (param === 'listId') {
          return 'LIS_123456';
        }
        return '';    
      }

      itemManagerFacadeStub.loadItemList = jasmine.createSpy('loadItemList');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      component.ngAfterViewInit();
            
      expect(itemManagerFacadeStub.loadItemList).toHaveBeenCalledWith('LIS_123456',Origin.ItemManager,'UK');
    });
  });

  describe('populateNavItems', () => {

    it('should call itemManagerFacade.setHeader passing in the name ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
          
      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      mockFolderInfo.isItemList = true;   

      tick(10);
      fixture.detectChanges();
      tick(10);
      component.populateNavItems(mockFolderInfo);

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('Mock Folder');
     
      }));

      it('should call itemManagerFacade.setBreadcrumbs passing in the breadcrumb array ', fakeAsync(() => {
        const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
            
        itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');
  
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;
  
        mockFolderInfo.isItemList = true;
        component.activeArea = { id: 'mockitem1', isItemList: true, type: AreaType.ItemLists}
        tick(10);
        fixture.detectChanges();
        tick(10);
        component.populateNavItems(mockFolderInfo);
  
        expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
          { name: 'Mock Root', path: '/itemmanager/' }, 
          { name: 'Mock Parent', path: '/itemmanager/mock parent' },
          { name: 'Mock Folder', path: '/itemmanager/mock' },
          { name: 'Mock Item List 1', path: '' }
        ]);
      }));
  });


});
