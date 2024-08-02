import { waitForAsync, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ItemManagerFacade, initFolderInfo, AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { of } from 'rxjs';
import { UiCommonTestDoublesModule } from '@hcworkspace/shared/legacy/ui-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UniqueItemNameStubDirective } from '../../components/item-manager-modal/unique-item-name-stub.directive';
import { ItemManagerObject, Origin } from '@hcworkspace/hcui/item-manager/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { ItemLibraryComponent } from './item-library.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { MockComponent, MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { NoItemsComponent } from '../../components/no-items/no-items.component';
import { Directive, Input, signal } from '@angular/core';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('ItemLibraryComponent', () => {
  let mockFolderInfo: ItemManagerObject;
  let itemManagerFacade: ItemManagerFacade;
  let applicationSettingsApi: ApplicationSettingsApi;

  const router: Router = <any>{
    navigate() {},
  };

  @Directive({ selector: '[mepSpinner]' })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
    @Input() mepSpinnerPosition;
  }

  beforeEach(
    waitForAsync(() => {
      mockFolderInfo = <ItemManagerObject>{
        id: 'mock',
        name: 'Mock Folder',
        childFolders: [
          {
            id: 'mockitem1',
            name: 'Mock Item List 1',
            isItemList: true,
            sortOrder: 1,
          },
          {
            id: 'mockitem2',
            name: 'Mock Item List 2',
            isItemList: true,
            sortOrder: 2,
          },
          {
            id: 'mockchild1',
            name: 'Mock Child Folder 1',
            isItemList: false,
            sortOrder: 1,
          },
          {
            id: 'mockitem3',
            name: 'Mock Item List 3',
            isItemList: true,
            sortOrder: 3,
          },
          {
            id: 'mockchild2',
            name: 'Mock Child Folder 2',
            isItemList: false,
            sortOrder: 2,
          },
          {
            id: 'mockchild3',
            name: 'Mock Child Folder 3',
            isItemList: false,
            sortOrder: 3,
          },
          {
            id: 'mockchild4',
            name: 'Mock Child Folder 4',
            isItemList: false,
            sortOrder: 4,
          },
        ],
        parentFolders: [
          {
            id: 'mock',
            name: 'Mock Folder',
            isItemList: false,
          },
          {
            id: 'mock parent',
            name: 'Mock Parent',
            isItemList: false,
          },
          {
            id: 'mock root',
            name: 'Mock Root',
            isItemList: false,
          },
        ],
      };

      applicationSettingsApi = MockService(ApplicationSettingsApi, {
        get region() {
          return signal('US' as const);
        },
      });

      const activatedRouteMock = <any>{
        paramMap: of({
          get() {},
        }),
      };

      const translocoServiceStub: TranslocoService = <any>{
        translateObject() {
          return {};
        },
        translate(item) {
          return item;
        },
        getActiveLang() {
          return '';
        },
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };

      const itemManagerFacadeStub = <any>{
        childFolders$: of([]),
        currentFolderInfo$: of(mockFolderInfo),
        isSelectedItemList$: of(false),
        loadFolder() {},
        saveFolder() {},
        editFolder() {},
        deleteFolder() {},
        setSelectedItem() {},
        setHeader(header: string) {},
        setBreadcrumbs(breadcrumbs: string) {},
        setToolbarItems(toolbarItems: MEPToolbarItem[]) {},
        resetFolderState() {},
      };

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          RouterTestingModule,
          DevextremeTestDoublesModule,
          FormsModule,
          UiCommonTestDoublesModule,
          TranslocoLocaleModule,
        ],
        declarations: [
          ItemLibraryComponent,
          MockComponent(ContentPaneComponent),
          ItemManagerListComponent,
          ItemManagerModalComponent,
          UniqueItemNameStubDirective,
          NoItemsComponent,
          MepSpinnerDirectiveStub,
        ],
        providers: [
            { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: Router, useFactory: () => router },
          { provide: ActivatedRoute, useValue: activatedRouteMock },
          { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        ],
      }).compileComponents();

      itemManagerFacade = TestBed.inject(ItemManagerFacade);
    })
  );

  describe('constructor', () => {
    it('should create', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      expect(component).toBeTruthy();
    });

    it('should reset the current folder state', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const resetSpy = spyOn(itemManagerFacadeStub, 'resetFolderState');
      TestBed.createComponent(ItemLibraryComponent);

      expect(resetSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call addEventListener to add the selectstart listener', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      window.addEventListener = jasmine.createSpy('addEventListener');

      component.ngOnInit();

      expect(window.addEventListener).toHaveBeenCalledWith('selectstart', component.preventTextSelection);
    });

    it('should NOT subscribe if the incoming folder info is initial/empty', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = of(<any>initFolderInfo);
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      const popSpy = spyOn(component, 'populateChildFolders');

      fixture.detectChanges();

      expect(popSpy).not.toHaveBeenCalled();
      expect(component.childFolders).toBeUndefined();
      expect(component.currentFolderId).toBeUndefined();
    });

    it('should set the current folder id to the value from the itemManagerFacade.currentFolderInfo$', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      mockFolderInfo.id = 'current folder test';
      mockFolderInfo.name = 'Mock Folder';

      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];

      fixture.detectChanges();

      component.currentFolderInfo$.subscribe(() => {
        tick(10);
        expect(component.currentFolderId).toEqual('current folder test');
      });
    }));

    it('should call populateChildFolders with childfolders', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];
      component.currentFolderId = '';
      fixture.detectChanges();
      component.currentFolderInfo$.subscribe(() => {
        tick(10);
        expect(component.populateChildFolders).toHaveBeenCalledWith(mockFolderInfo.childFolders);
      });
    }));

    it('should call itemManagerFacade.loadFolder with the folderid if the folderId is not null and not empty ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'FOL_723862864823';
        },
      });

      spyOnProperty(applicationSettingsApi, 'region').and.returnValue(signal("UK"));
      itemManagerFacadeStub.loadFolder = jasmine.createSpy('loadFolder');

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];      

      fixture.detectChanges();
      expect(itemManagerFacadeStub.loadFolder).toHaveBeenCalledWith('FOL_723862864823', Origin.ItemManager, 'UK');
    });

    it('should call itemManagerFacade.loadFolder with "" if the folderId and listid are empty', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return '';
        },
      });

      spyOnProperty(applicationSettingsApi, 'region').and.returnValue(signal("UK"));
      itemManagerFacadeStub.loadFolder = jasmine.createSpy('loadFolder');

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];
      component.region = 'UK';

      fixture.detectChanges();
      expect(itemManagerFacadeStub.loadFolder).toHaveBeenCalledWith('', Origin.ItemManager, 'UK');
    });

    it('should set the region from the application settings api', () => {     
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.region = '';
      component.ngOnInit();

      fixture.detectChanges();
      expect(component.region).toEqual('US');
    });
  });

  it('should sort the folders and item lists', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.createdItemIdentifier = 'Mock Item List 1' + 1;

    const setHasNewElementSpy = spyOn(component, 'setHasNewElement');
    const setActiveElementSpy = spyOn(component, 'setActiveElement');
    component.populateChildFolders(mockFolderInfo.childFolders);

    expect(setHasNewElementSpy).toHaveBeenCalled();
    expect(setActiveElementSpy).toHaveBeenCalled();
  });

  describe('ngOnDestroy', () => {
    it('should reset the current folder state', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const resetSpy = spyOn(itemManagerFacadeStub, 'resetFolderState');
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      component.ngOnDestroy();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should set alive to false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      component.alive = true;

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
    });

    it('should call removeEventListener and remove the click event from the window ', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      window.removeEventListener = jasmine.createSpy('removeEventListener');

      component.ngOnDestroy();

      expect(window.removeEventListener).toHaveBeenCalledWith('click', component.handleWindowClick);
    });

    it('should call removeEventListener to remove the selectstart listener', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      window.removeEventListener = jasmine.createSpy('removeEventListener');

      component.ngOnDestroy();

      expect(window.removeEventListener).toHaveBeenCalledWith('selectstart', component.preventTextSelection);
    });
  });

  describe('handleWindowClick', () => {
    it('should set isWindowClick to true if the Modal.visible is false', () => {
      const eventSub = <any>{
        stopPropagation() {},
      };
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        visible: false,
      };
      component.resetActiveElement = jasmine.createSpy('resetActiveElement');
      component.isCustomModalVisible = jasmine.createSpy('isCustomModalVisible').and.returnValue(false);
      component.handleWindowClick(eventSub);

      expect(component.isWindowClick).toEqual(true);
    });

    it('should call resetActiveElement if the Modal.visible is false', () => {
      const eventSub = <any>{
        stopPropagation() {},
      };
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        visible: false,
      };
      component.isCustomModalVisible = jasmine.createSpy('isCustomModalVisible').and.returnValue(false);
      component.resetActiveElement = jasmine.createSpy('resetActiveElement');

      component.handleWindowClick(eventSub);

      expect(component.resetActiveElement).toHaveBeenCalled();
    });

    it('should not call resetActiveElement if the Modal.visible is true', () => {
      const eventSub = <any>{
        stopPropagation() {},
      };
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        visible: true,
      };
      component.resetActiveElement = jasmine.createSpy('resetActiveElement');

      component.handleWindowClick(eventSub);

      expect(component.resetActiveElement).not.toHaveBeenCalled();
    });

    it('should call stopPropagation', () => {
      const eventSub = <any>{
        stopPropagation() {},
      };
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        visible: true,
      };
      eventSub.stopPropagation = jasmine.createSpy('stopPropagation');

      component.handleWindowClick(eventSub);

      expect(eventSub.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('preventTextSelection()', () => {
    it('should prevent selectstart events from propagating', () => {
      const eventStub = <any>{
        target: { className: 'abc list-item 123' },
        preventDefault() {},
        stopImmediatePropagation() {},
      };
      const preventSpy = spyOn(eventStub, 'preventDefault');
      const stopSpy = spyOn(eventStub, 'stopImmediatePropagation');
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      component.preventTextSelection(eventStub);

      expect(stopSpy).toHaveBeenCalled();
      expect(preventSpy).toHaveBeenCalled();
    });

    it('should NOT prevent selectstart events from propagating', () => {
      const eventStub = <any>{
        target: { className: 'abc 123' },
        preventDefault() {},
        stopImmediatePropagation() {},
      };
      const preventSpy = spyOn(eventStub, 'preventDefault');
      const stopSpy = spyOn(eventStub, 'stopImmediatePropagation');
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      component.preventTextSelection(eventStub);

      expect(stopSpy).not.toHaveBeenCalled();
      expect(preventSpy).not.toHaveBeenCalled();
    });
  });

  describe('no-items component', () => {
    it('should be visible if the incoming folder data has no child folders', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      mockFolderInfo.childFolders = [];
      itemManagerFacadeStub.currentFolderInfo$ = of(<any>mockFolderInfo);
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.directive(NoItemsComponent))).toBeTruthy();
    });

    it('should NOT be visible if the incoming folder data has child folders', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = of(<any>mockFolderInfo);
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.directive(NoItemsComponent))).toBeFalsy();
    });
  });

  it('populateChildFolders should set isDataLoaded', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(<any>mockFolderInfo.childFolders);

    expect(component.isDataLoaded).toEqual(true);
  });

  it('populateChildFolders should fill the folders and itemlists arrays', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.folders = [];
    component.itemLists = [];

    component.populateChildFolders(<any>mockFolderInfo.childFolders);

    expect(component.folders.length).toEqual(4);

    expect(component.folders[0]).toEqual(<ItemManagerObject>{
      id: 'mockchild1',
      name: 'Mock Child Folder 1',
      isItemList: false,
      sortOrder: 1,
    });
    expect(component.folders[1]).toEqual(<ItemManagerObject>{
      id: 'mockchild2',
      name: 'Mock Child Folder 2',
      isItemList: false,
      sortOrder: 2,
    });
    expect(component.folders[2]).toEqual(<ItemManagerObject>{
      id: 'mockchild3',
      name: 'Mock Child Folder 3',
      isItemList: false,
      sortOrder: 3,
    });
    expect(component.folders[3]).toEqual(<ItemManagerObject>{
      id: 'mockchild4',
      name: 'Mock Child Folder 4',
      isItemList: false,
      sortOrder: 4,
    });

    expect(component.itemLists.length).toEqual(3);

    expect(component.itemLists[0]).toEqual(<ItemManagerObject>{
      id: 'mockitem1',
      name: 'Mock Item List 1',
      isItemList: true,
      sortOrder: 1,
    });

    expect(component.itemLists[1]).toEqual(<ItemManagerObject>{
      id: 'mockitem2',
      name: 'Mock Item List 2',
      isItemList: true,
      sortOrder: 2,
    });

    expect(component.itemLists[2]).toEqual(<ItemManagerObject>{
      id: 'mockitem3',
      name: 'Mock Item List 3',
      isItemList: true,
      sortOrder: 3,
    });
  });

  it('showDeleteConfirmationDialog sets the correct title, message and labels for folders and item lists', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    const translateService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translateService, 'translate');

    component.showDeleteConfirmationDialog('itemList', 'listName');

    expect(translateSpy).toHaveBeenCalledWith('itemManagerFeature.itemManager.deleteItemListDialog.title');
    expect(translateSpy).toHaveBeenCalledWith('itemManagerFeature.itemManager.deleteItemListDialog.message', { itemListName: 'listName' });
  });

  describe('setHasNewElement', () => {
    it('should set hasNewElement to false if parameter passed is false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.hasNewElement = true;
      component.setHasNewElement(false);
      expect(component.hasNewElement).toEqual(false);
    });

    it('should set hasNewElement to true if parameter passed is true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.setHasNewElement(true);
      expect(component.hasNewElement).toEqual(true);
    });
  });

  describe('navigateToChild', () => {
    it('should call resetActiveElement with true and navigate to "/mycontent/item-library/folders/[id]" if activeElement equals the passed in id and getActiveElementType returns "folder"', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      const routerSub = <Router>TestBed.inject(Router);
      routerSub.navigate = jasmine.createSpy('navigate');

      component.activeElement = 'id1';
      spyOn(component, 'getActiveElementType').and.returnValue('folder');
      component.resetActiveElement = jasmine.createSpy('resetActiveElement');

      component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
      component.navigateToChild('id1');

      expect(component.resetActiveElement).toHaveBeenCalledWith(true);
      expect(routerSub.navigate).toHaveBeenCalledWith(['/mycontent/item-library/folders/', 'id1']);
    });

    it('should call resetActiveElement with true and navigate to "/mycontent/item-library/lists/[id]" if activeElement equals the passed in id and getActiveElementType returns "itemList"', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      const routerSub = <Router>TestBed.inject(Router);
      routerSub.navigate = jasmine.createSpy('navigate');

      component.activeElement = 'id1';
      spyOn(component, 'getActiveElementType').and.returnValue('itemList');
      component.resetActiveElement = jasmine.createSpy('resetActiveElement');

      component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
      component.navigateToChild('id1');

      expect(component.resetActiveElement).toHaveBeenCalledWith(true);
      expect(routerSub.navigate).toHaveBeenCalledWith(['/mycontent/item-library/lists', 'id1']);
    });
  });

  describe('setActiveElement', () => {
    it('should set isBenign click to true if isWindowClick is true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = undefined;
      component.isWindowClick = true;
      component.isBenignClick = false;

      component.setActiveElement('mockitem1');
      expect(component.isWindowClick).toEqual(true);
    });

    it('should not set isBenign click to true if isWindowClick is false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = undefined;
      component.isWindowClick = false;
      component.isBenignClick = false;

      component.setActiveElement('mockitem1');
      expect(component.isBenignClick).toEqual(false);
    });

    it('should set the activeElement to undefined and emit the itemSelected event with undefined if the childfolders is undefined', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = '12345';
      component.childFolders = undefined;
      component.itemSelected.emit = jasmine.createSpy('emit');

      component.setActiveElement('mockitem1');

      expect(component.activeElement).toEqual(undefined);
      expect(component.itemSelected.emit).toHaveBeenCalledWith(undefined);
    });

    it('should set the activeElement to undefined and emit the itemSelected event with undefined if the childfolders is an empty array', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = '12345';
      component.childFolders = [];
      component.itemSelected.emit = jasmine.createSpy('emit');

      component.setActiveElement('mockitem1');

      expect(component.activeElement).toEqual(undefined);
      expect(component.itemSelected.emit).toHaveBeenCalledWith(undefined);
    });

    it('should set the activeElement to undefined and emit the itemSelected event with undefined if passed in id is not in the child array', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = '12345';
      component.itemSelected.emit = jasmine.createSpy('emit');
      component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
      component.setActiveElement('mockitem1');

      expect(component.activeElement).toEqual(undefined);
      expect(component.itemSelected.emit).toHaveBeenCalledWith(undefined);
    });

    describe('id passed in exists in the childfolders array', () => {
      describe('isclick is true', () => {
        it('should set the activeElementUpdated to true if activeElement not equal to passed in id', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElementUpdated = false;
          component.activeElement = '12345';
          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', true);
          expect(component.activeElementUpdated).toEqual(true);
        });

        it('should set the activeElement to the id and emit the itemSelected event with the id if activeElement is not equal to the passed in Id', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElement = '12345';
          component.itemSelected.emit = jasmine.createSpy('emit');
          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1');

          expect(component.activeElement).toEqual('id1');
          expect(component.itemSelected.emit).toHaveBeenCalledWith('id1');
        });

        it('should not call resetActiveElement with true and navigate to "/mycontent/lists/[id]" if activeElement equals the passed in id and getActiveElementType returns "null"', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          const routerSub = <Router>TestBed.inject(Router);
          routerSub.navigate = jasmine.createSpy('navigate');
          component.activeElement = 'id1';
          spyOn(component, 'getActiveElementType').and.returnValue(null);
          component.resetActiveElement = jasmine.createSpy('resetActiveElement');
          component.itemSelected.emit = jasmine.createSpy('emit');

          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', true);

          expect(component.resetActiveElement).not.toHaveBeenCalled();
          expect(routerSub.navigate).not.toHaveBeenCalled();
        });

        it('should set the activeElement and emit itemSelected with the id if activeElement equals the passed in id but getActiveElementType returns "null"', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;

          component.activeElement = 'id1';
          spyOn(component, 'getActiveElementType').and.returnValue(null);
          component.resetActiveElement = jasmine.createSpy('resetActiveElement');
          component.itemSelected.emit = jasmine.createSpy('emit');

          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', true);

          expect(component.resetActiveElement).not.toHaveBeenCalled();
        });

        it('should set the activeElement and emit itemSelected with the id if activeElement equals the passed in id but getActiveElementType returns "null"', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;

          component.activeElement = 'id1';
          spyOn(component, 'getActiveElementType').and.returnValue(null);
          component.resetActiveElement = jasmine.createSpy('resetActiveElement');
          component.itemSelected.emit = jasmine.createSpy('emit');

          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', true);

          expect(component.resetActiveElement).not.toHaveBeenCalled();
        });
      });

      describe('isclick is false', () => {
        it('should not set the activeElementUpdated to true', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElement = '12345';
          component.activeElementUpdated = false;
          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', false);

          expect(component.activeElementUpdated).toEqual(false);
        });

        it('should set createdItemIdentifier to an empty string if isclick is false', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElement = '12345';
          component.createdItemIdentifier = 'set to a value';

          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', false);

          expect(component.createdItemIdentifier).toEqual('');
        });

        it('should set the activeElement to the passed in id and emit itemSelected with the id', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElement = '12345';
          component.activeElementUpdated = false;
          component.itemSelected.emit = jasmine.createSpy('emit');
          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];

          component.setActiveElement('id1', false);

          expect(component.activeElement).toEqual('id1');
          expect(component.itemSelected.emit).toHaveBeenCalledWith('id1');
        });

        it('should not set the activeElementUpdated to true if isclick is false', () => {
          const fixture = TestBed.createComponent(ItemLibraryComponent);
          const component = fixture.componentInstance;
          component.activeElement = '12345';
          component.activeElementUpdated = false;
          component.childFolders = <any>[{ id: 'id1' }, { id: 'id2' }];
          component.setActiveElement('id1', false);

          expect(component.activeElementUpdated).toEqual(false);
        });
      });
    });
  });

  describe('resetActiveElement', () => {
    it('should set iactiveElementUpdated to False, isBenignClick to false and emit itemSelected with the value of activeElement', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElementUpdated = true;
      component.isBenignClick = true;
      component.itemSelected.emit = jasmine.createSpy('emit');

      component.resetActiveElement();

      expect(component.isBenignClick).toEqual(false);
      expect(component.activeElementUpdated).toEqual(false);
      expect(component.itemSelected.emit).toHaveBeenCalledWith(component.activeElement);
    });

    it('should set isWindowClick to false ', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isWindowClick = true;

      component.resetActiveElement();

      expect(component.isWindowClick).toEqual(false);
    });

    it('should set activeElement to undefined if force is true, activeElementUpdated is true and isBenignClick is false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;
      component.activeElementUpdated = true;

      component.resetActiveElement(true);

      expect(component.activeElement).toBeUndefined();
    });

    it('should set activeElement to undefined if force is false, activeElementUpdated is false and isBenignClick is false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElementUpdated = false;
      component.isBenignClick = false;

      component.resetActiveElement();

      expect(component.activeElement).toBeUndefined();
    });

    it('should not set activeElement to undefined if force is false, activeElementUpdated is true and isBenignClick is false', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElementUpdated = true;
      component.activeElement = '12345';
      component.isBenignClick = false;

      component.resetActiveElement();

      expect(component.activeElement).not.toEqual(undefined);
    });

    it('should not set activeElement to undefined if force is false, activeElementUpdated is false and isBenignClick is true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElementUpdated = false;
      component.activeElement = '12345';
      component.isBenignClick = true;

      component.resetActiveElement(false);

      expect(component.activeElement).not.toEqual(undefined);
    });
  });

  describe('getActiveElementName', () => {
    it('should return null if getting an active element name is called without an active element', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = null;
      let activeName = component.getActiveElementName();
      expect(activeName).toBe(null);
    });

    it('should get an active elements name', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = 'mockchild1';
      let activeName = component.getActiveElementName();
      expect(activeName).toBe('Mock Child Folder 1');
    });
  });

  describe('getActiveElementSortOrder', () => {
    it('should return null if getting an active elements sort order is called without an active element', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = null;
      let activeSort = component.getActiveElementSortOrder();
      expect(activeSort).toBe(null);
    });

    it('should get an active elements sort order', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = 'mockchild1';
      let activeSort = component.getActiveElementSortOrder();
      expect(activeSort).toBe(1);
    });
  });

  describe('getActiveElementType', () => {
    it('should get active element type for itemLists', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = 'mockitem1';
      let activeType = component.getActiveElementType();
      expect(activeType).toBe('itemList');
    });

    it('should get active element type for folders', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = 'mockchild1';
      let activeType = component.getActiveElementType();
      expect(activeType).toBe('folder');
    });

    it('should return null if no active element', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = null;
      let activeType = component.getActiveElementType();
      expect(activeType).toBe(null);
    });

    it('should return null if no match', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders(mockFolderInfo.childFolders);
      component.activeElement = 'whatwhat';
      let activeType = component.getActiveElementType();
      expect(activeType).toBe(null);
    });
  });

  describe('onModalHidden', () => {
    it('should null the modalParameters.input', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modalParameters = {
        input: 'NOT NULL',
      };

      expect(component.modalParameters.input).not.toBeNull();
      component.onModalHidden({});
      expect(component.modalParameters.input).toBeNull();
    });
  });

  describe('modalHide', () => {
    it('should call modal.instance.hide', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide() {},
        },
      };
      const hideSpy = spyOn(component.modal.instance, 'hide');

      component.modalHide(null);

      expect(hideSpy).toHaveBeenCalled();
    });
  });

  describe('upsert', () => {
    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert('folder', 'newFolder');

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "itemList" should create a new object and call facade saveFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert('itemList', 'newFolder');

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "folder" should and call facade editFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert('folder', 'newFolderName', true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "itemList" should call facade editFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert('itemList', 'newFolderName', true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert('folder', 'newFolder');

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with activeElement should call editFolder with the activeElement as id', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'editFolder');
      component.activeElement = 'activeId';
      component.childFolders = [
        // setting up child "folder" (mocks)
        {
          id: 'activeId',
          name: 'oldFolderName',
          sortOrder: 1,
          parentId: null,
          isItemList: false,
          partList: [],
          parentFolders: [],
          childFolders: [],
          version: null,
          origin: null,
          discriminator: null,
        },
        {
          id: 'notActiveId',
          name: 'otherFolder',
          sortOrder: 2,
          parentId: null,
          isItemList: false,
          partList: [],
          parentFolders: [],
          childFolders: [],
          version: null,
          origin: null,
          discriminator: null,
        },
      ];

      component.upsert('folder', 'newFolderName', true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalledWith(
        jasmine.objectContaining({ id: 'activeId', name: 'newFolderName' })
      );
    });
  });

  describe('submitButtonIsEnabled', () => {
    it('should return false if input is null or only empty/whitespace', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled(null);
      var test2 = component.submitButtonIsEnabled('');
      var test3 = component.submitButtonIsEnabled('            ');

      expect(test1).toEqual(false);
      expect(test2).toEqual(false);
      expect(test3).toEqual(false);
    });

    it('should return true if input is not null or not only empty/whitespace', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled('null');
      var test2 = component.submitButtonIsEnabled('____');
      var test3 = component.submitButtonIsEnabled(' name trim front');
      var test4 = component.submitButtonIsEnabled('name trim end     ');

      expect(test1).toEqual(true);
      expect(test2).toEqual(true);
      expect(test3).toEqual(true);
      expect(test4).toEqual(true);
    });
  });

  describe('modalCallback', () => {
    it('should call upsert with the past in data type, input and action to true if data.action equals "edit', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.upsert = jasmine.createSpy('upsert');
      component.modal = <any>{
        instance: {
          hide() {},
        },
      };
      const dataSub = {
        type: 'test type',
        input: 'test Input',
        action: 'edit',
      };

      component.modalCallback(dataSub);

      expect(component.upsert).toHaveBeenCalledWith('test type', 'test Input', true);
    });

    it('should call upsert with the past in data type, input and action to false if data.action doesnt equal "edit', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.upsert = jasmine.createSpy('upsert');
      component.modal = <any>{
        instance: {
          hide() {},
        },
      };
      const dataSub = {
        type: 'test type',
        input: 'test Input',
        action: 'not edit',
      };

      component.modalCallback(dataSub);

      expect(component.upsert).toHaveBeenCalledWith('test type', 'test Input', false);
    });

    it('should call the modal instance hide method', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide() {},
        },
      };
      const dataSub = {
        type: 'test type',
        input: 'test Input',
        action: 'edit',
      };
      component.modal.instance.hide = jasmine.createSpy('hide');

      component.modalCallback(dataSub);

      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });

  describe('addItem', () => {
    it('should set isBenignClick to true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.addItem('folder');

      expect(component.isBenignClick).toEqual(true);
    });

    it('should set the modal parameters for a folder if itemType passed in is "folder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.addItem('folder');

      expect(component.modalParameters.action).toEqual('create');
      expect(component.modalParameters.type).toEqual('folder');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.itemManager.addNewFolder');
      expect(component.modalParameters.label).toEqual('itemManagerFeature.itemManager.folderName');
      expect(component.modalParameters.placeholder).toEqual('itemManagerFeature.itemManager.folderName');
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('itemManagerFeature.itemManager.addFolder');
      expect(component.modalParameters.sender).toEqual(component);
    });

    it('should set the modal parameters for an itemList if itemType passed in is "itemList', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.addItem('itemList');

      expect(component.modalParameters.action).toEqual('create');
      expect(component.modalParameters.type).toEqual('itemList');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.itemManager.addNewItemList');
      expect(component.modalParameters.label).toEqual('itemManagerFeature.itemManager.itemListName');
      expect(component.modalParameters.placeholder).toEqual('itemManagerFeature.itemManager.itemListName');
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('itemManagerFeature.itemManager.addItemList');
      expect(component.modalParameters.sender).toEqual(component);
    });

    it('should set not the modal parameters if itemType passed in is not recognized', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.addItem('test');

      expect(component.modalParameters).toBeNull();
    });
  });

  describe('editItem', () => {
    it('should set isBenignClick to true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.editItem();

      expect(component.isBenignClick).toEqual(true);
    });

    it('should set the modal parameter input to the active elementName', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getActiveElementName').and.returnValue('7896441');
      spyOn(component, 'getActiveElementType').and.returnValue('folder');

      component.editItem();

      expect(component.modalParameters.input).toEqual('7896441');
    });

    it('the modal parameters for editing a folder if the active itemType is "folder"', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getActiveElementName').and.returnValue('7896441');
      spyOn(component, 'getActiveElementType').and.returnValue('folder');

      component.editItem();

      expect(component.modalParameters.action).toEqual('edit');
      expect(component.modalParameters.type).toEqual('folder');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.itemManager.editFolderName');
      expect(component.modalParameters.label).toEqual('itemManagerFeature.itemManager.folderName');
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('itemManagerFeature.itemManager.editFolder');
      expect(component.modalParameters.sender).toEqual(component);
    });

    it('the modal parameters for editing an itemList if the active itemType is "itemList"', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getActiveElementName').and.returnValue('7896441');
      spyOn(component, 'getActiveElementType').and.returnValue('itemList');

      component.editItem();

      expect(component.modalParameters.action).toEqual('edit');
      expect(component.modalParameters.type).toEqual('itemList');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.itemManager.editItemListName');
      expect(component.modalParameters.label).toEqual('itemManagerFeature.itemManager.itemListName');
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('itemManagerFeature.itemManager.editItemList');
      expect(component.modalParameters.sender).toEqual(component);
    });
  });

  describe('deleteItem', () => {
    it('should set isBenignClick to true', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;

      component.deleteItem();

      expect(component.isBenignClick).toEqual(true);
    });

    it('should display a confirmation modal when delete button is clicked', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.getActiveElementType = jasmine.createSpy('getActiveElementType').and.returnValue('folder');
      component.getActiveElementName = jasmine.createSpy('getActiveElementName').and.returnValue('dummy-folder');
      const dxCustomDialogSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));

      component.deleteItem();

      expect(dxCustomDialogSpy).toHaveBeenCalled();
    });

    it('should dismiss the confirmation modal when cancel button is clicked', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.getActiveElementType = jasmine.createSpy('getActiveElementType').and.returnValue('folder');
      component.getActiveElementName = jasmine.createSpy('getActiveElementName').and.returnValue('dummy-folder');
      const dxCustomDialogSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));

      component.deleteItem();
      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});

      expect(cancelButtonResult).toBeFalsy();
    });
  });

  describe('clearSelectedItem', () => {
    it('should clear the currently selected item before', async () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.activeElement = 'selected-item';
      fixture.detectChanges();

      component.clearSelectedItem();
      fixture.detectChanges();

      const contentComponent = fixture.debugElement
        .query(By.directive(ContentPaneComponent))
        .injector.get(ContentPaneComponent);
      expect(contentComponent.activeElement).toBeUndefined();
    });
  });

  describe('populateNavItems', () => {
    it('should call itemManagerFacade.setHeader passing an empty string ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      mockFolderInfo.isItemList = false;

      component.populateNavItems(mockFolderInfo);

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('');
    }));

    it('should call itemManagerFacade.setBreadcrumbs passing in the breadcrumb array ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      component.populateNavItems(mockFolderInfo);

      expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
        { name: 'Mock Root', path: '/mycontent/item-library/' },
        { name: 'Mock Parent', path: '/mycontent/item-library/folders/mock parent' },
        { name: 'Mock Folder', path: '/mycontent/item-library/folders/mock' },
      ]);
    }));
  });

  describe('importFiles', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;

      expect(component.importFiles).toThrowError('Method not implemented.');
    });
  });
});
