import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import {
  SystemwbsesFacade,
  CostLibraryConfig
} from '@hcworkspace/ecui/cost-library/data-access';
import {
  CostLibraryItemService, CostLibraryService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { Wbs as WbsVM } from '../../../../../data-access/src/lib/models/viewmodel/wbs';
import { ElementRef } from '@angular/core';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsType } from '../../../../../data-access/src/lib/models/viewmodel/wbstype';
import { WbsService } from '../../../../../data-access/src/lib/services/wbs.service';
import { WbsItemsFacade } from '../../../../../data-access/src/lib/+state/wbs-items.facade';
import { WbsTypeClients } from '../../../../../data-access/src/lib/models/dto/wbstype';
import { MEPEstimateDto, SharedEstimateService, EstimateService, EstimateTotalsService } from '@hcworkspace/ecui/estimates/data-access';
import { Estimate, EstimateDataAccess, EstimateDataSource, WbsHierarchy, WbsType as WbsTypeEstimate, WbsItem, EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { EstimatesConfig } from '@hcworkspace/ecui/estimates/data-access';
import { TextInputComponent, MoreKeys, KeyboardEventKey, TextInputLogic, MoreMenuComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { WbsServiceStub } from '../../../../../data-access/src/lib/services/wbs.service.spec';

describe('WbsItemsRowComponent', () => {
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;
  let estimate: Estimate;

  beforeEach(waitForAsync(() => {
    const wbsItemsFacadeStub = <any>{
      get getCreated$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      deleteWbsItem: () => {},
      clearCreatedWbsItem: () => {},
      clearUpdatedWbsItem: () => {},
      createWbsItem: () => {},
      editWbsItem: () => {}
    };

    const libraryItemsFacadeStub: CostLibraryItemService = <any>{
      checkWbsIsInUse() {}
    };

    const costLibraryServiceStub: CostLibraryService = <any>{
      checkWbsIsInUse() {}
    };

    const sharedEstimateServiceStub = <any>{
      get sharedEstimate$() {
        return of(undefined);
      },
      get mepEstimate$() {
        return of(undefined);
      }
    };

    const estimateServiceStub = <any>{
      get() { return of([]); }
    }
    const estimateTotalsServiceStub = <any>{

    }
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        MatIconTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent, MockComponent(MoreMenuComponent), TextInputComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent, 
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        WbsServiceStub.provide(),
        { provide: SystemwbsesFacade },
        { provide: CostLibraryItemService, useFactory: () => libraryItemsFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: EstimatesConfig, useValue: {} },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } },
        { provide: SharedEstimateService, useFactory: () => sharedEstimateServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateTotalsService, useFactory: () => estimateTotalsServiceStub}
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;
    component.setWbs = null;
    component.setWbs = new EditingWbsRow();

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ngOnInit', () => {
    component.wbsRow = undefined;
    component.setTextCode = new TextInputComponent(null);
    component.setTextDescription = new TextInputComponent(null);
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const wbs = new WbsVM();
    wbs.name = 'wbs1';
    wbs.id = '01';
    wbs.code = '001';

    component.setTextCode = new TextInputComponent(null);
    component.setTextDescription = new TextInputComponent(null);

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeLogic.setInitialValue('001');
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    fixture.detectChanges();
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    spyOnProperty(wbsItemsFacade, 'getCreated$', 'get').and.returnValue(of(wbs));
    const spy = spyOn(wbsItemsFacade, 'clearCreatedWbsItem');

    wbs.id = '01';
    wbs.lastModified = new Date();
    wbs.lastModifiedBy = 'user 1';

    spyOnProperty(wbsItemsFacade, 'getUpdated$', 'get').and.returnValue(of(wbs));

    const sharedEstimateService = TestBed.inject(SharedEstimateService);
    const estimate = new Estimate('1', 'Test Est');
    spyOnProperty(sharedEstimateService, 'sharedEstimate$', 'get').and.returnValue(of(estimate));

    // const mepEstimate = new MEPEstimateDto();
    // spyOnProperty(sharedEstimateService, 'mepEstimate$', 'get').and.returnValue(of(mepEstimate));

    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;
    
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.wbsRow.estimate).toBe(estimate);
    //expect(component.mepEstimate).toBe(mepEstimate);
    expect(component.wbsRow.codeInput.input.nativeElement.focus).toBeTruthy();
  });
  it('should validate code key', () => {
    component.wbsRow.codeLogic.value = 'abcdefghijklmnopqrstuvwxyzabcde';
    component.wbsRow.nameLogic.value = 'name';
    component.wbsRow.nameLogic.errorCode = 'wbsItemDescriptionAlreadyExists';
    component.validateCodeKey();

    component.wbsRow.nameLogic.errorCode = 'wbsItemDescriptionAlreadyExists';
    expect(component.wbsRow.codeLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate name key', () => {
    component.wbsRow.nameLogic.value =
      'abcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmno';
    component.validateNameKey();
    expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

    component.wbsRow.codeLogic.setInitialValue('Largest name to validate the maximum length');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.codeLogic.errorCode = '';
    component.wbsRow.isCreateSave = true;
    component.wbsRow.wbs = undefined;
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    component.wbsRow.editingWbsRowParent = new EditingWbsRow();
    component.wbsRow.editingWbsRowParent.children = [];
    const siblings = component.getSiblingWbses;
    component.wbsRowItem = undefined;
    component.onExpandOrCollapseClick();

    component.wbsRowItem = { nativeElement: document.createElement('div') as EventTarget } as ElementRef;
    component.onExpandOrCollapseClick();
    expect(component.wbsRow.isExpanded).toBeFalsy();
  });

  it('should validate onKeyPress Wbs Control', () => {
    component.onKeyPressWbsRowControl({
      key: KeyboardEventKey.ArrowUp,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent);

    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy= spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);

    expect(spy).toHaveBeenCalled();
  });

  it('it should validate code and description empty', () => {
    component.wbsRow.codeLogic.value = '';
    component.wbsRow.nameLogic.value = '';
    component.checkCodeAndDescriptionEmpty();
    expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
    component.wbsRow.nameLogic.errorCode = 'eitherWbsItemCodeOrItemDescriptionIsRequried';
  });

  it('on tab add child event', () => {
    component.onTabAddChildLevel({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.onTabAddChildLevel({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.levelNo = 0;
    component.wbsRow.codeLogic.setInitialValue('001');
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    component.wbsRow.children.push(wbs);
    component.allWbses = new Array<EditingWbsRow>();

    component.wbsTypes = [
      {
        id: '1',
        name: 'wbs',
        code: '001',
        createdBy: 'User1',
        created: new Date(),
        isJobCostCategory: false,
        lastModifiedBy: 'user1',
        isOnline: true,
        lastModified: new Date(),
        order: 1,
        parentId: undefined,
        parent: undefined, 
        rootWorkBreakDownTypeId: undefined,
        wbsHierarchyId: 'wbs1',
        wbsHierarchy: undefined,
        wbsTypeClient: WbsTypeClients.system,
        clientId: "",
        wbses: []
      }
    ];
    component.onTabAddChildLevel(({ key: KeyboardEventKey.Enter } as unknown) as KeyboardEvent);
    component.addChildLevels();
    component.wbsRow.isExpanded = false;

    expect(component.addChildLevels).toBeTruthy();
  });

  it(' should validate name blur', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.nameLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.nameLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbsRow, wbs];
    expect(component.wbsRow.nameLogic.validateBlur()).toBeFalsy();
  });

  it(' should validate code blur', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.codeLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.codeLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbsRow, wbs];
    component.wbsRow.codeLogic.validateBlur();

    component.wbsRow.codeLogic.setInitialValue('11');
    expect(component.wbsRow.codeLogic.validateBlur()).toBeTruthy();
  });

  it('should show delete confirmation model for system level wbs', () => {
    component.moreClicked(MoreKeys.Duplicate);
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';

    component.wbsTypeClient = WbsTypeClients.system;

    // const elem1 = document.getElementById('wbsItemsDeleteConfirmModal') as HTMLElement;
    // expect(elem1).toBeFalsy;
    const service = TestBed.inject(CostLibraryService);
    const checkWbsIsInUse = spyOn(service, 'checkWbsIsInUse').withArgs([component.wbsRow].map(wbs => wbs.wbs.id));
    spyOn(component.wbsItemsCantDeleteModal, 'show');
    checkWbsIsInUse.and.returnValue(of(true));

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsCantDeleteModal.show).toHaveBeenCalled();

    checkWbsIsInUse.and.returnValue(of(false));
    spyOn(component.wbsItemsDeleteConfirmModal, 'show');

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsDeleteConfirmModal.show).toHaveBeenCalled();

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbsRow);
    const wbs = new EditingWbsRow();
    wbs.wbs = null;
    //wbs.wbs.code='001';
    component.parentWbses.push(wbs);
    component.allWbses = component.parentWbses;

    const spy = spyOn(component, 'deleteWbs');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();
  });

  it('should show delete confirmation model for estimate level wbs', () => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.estimate = estimate;
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    const wbsItems = component.wbsRow.estimate.wbsItems.getAll();

    
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = wbsItems[0].id;
    component.wbsRow.wbs.wbsType = new WbsType();

    component.wbsTypeClient = WbsTypeClients.estimate;

    const spy = spyOn(component, 'onPromptDelete');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();

    // Else part
    component.wbsRow.estimate = undefined;
    component.wbsRow.wbs.wbsType = undefined;
    component.wbsRow.wbs.id = '2';
    component.wbsTypeClient = WbsTypeClients.estimate;
    component.moreClicked(MoreKeys.Delete);
    expect(component.deleteWbsId).not.toBe('2');
  });

  it('check for duplication', () => {
    component.parentWbses = [component.wbsRow];
    component.wbsRow.wbs = new WbsVM();

    component.wbsRow.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('set error ID for duplication', () => {
    component.parentWbses = [component.wbsRow];
    component.wbsRow.wbs = new WbsVM();

    component.wbsRow.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('should cancel WBS modal when there is error', () => {
    component.parentWbses = [component.wbsRow];
    component.wbsRow.wbs = new WbsVM();

    component.wbsRow.wbs.id = '1';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');
    // component.wbs.wbsHasError;
    component.wbsRow.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsItemsDeleteConfirmCancel();

    // component.wbs.wbsHasError;
    component.wbsRow.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsCantDeleteConfirmOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Should save or update wbs', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.wbsType = new WbsType();
    wbs.codeLogic.setInitialValue('111');
    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const spy1 = spyOn(wbsItemsFacade, 'createWbsItem');

    component.saveOrUpdate(wbs);
    expect(spy1).toHaveBeenCalled();

    wbs.wbs.id = '5';
    wbs.codeLogic.setInitialValue('100');
    wbs.codeLogic.dirty = true;
    wbs.nameLogic.setInitialValue('new name');
    wbs.nameLogic.dirty = true;
    const spy = spyOn(wbsItemsFacade, 'editWbsItem');

    component.saveOrUpdate(wbs);
    expect(spy).toHaveBeenCalled();

    wbs.codeLogic.dirty = false;
    wbs.nameLogic.dirty = false;
    component.saveOrUpdate(wbs);
    expect(spy).toHaveBeenCalled();
  });

  it('should be able to get background color', () => {
    expect(component.getBackgroundColor(1)).toMatch('E0E0E0');
    expect(component.getBackgroundColor(2)).toMatch('E5E5E5');
    expect(component.getBackgroundColor(3)).toMatch('E8E8E8');
    expect(component.getBackgroundColor(4)).toMatch('F0F0F0');
    expect(component.getBackgroundColor(5)).toMatch('F5F5F5');
    expect(component.getBackgroundColor(6)).toMatch('F8F8F8');
    expect(component.getBackgroundColor(7)).toMatch('FFFFFF');
  });

  it('Should focus out row', () => {
    component.wbsRow.isRowSelected = false;
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow = new EditingWbsRow();
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.nameLogic.value = '';
    component.wbsRow.nameLogic.errorCode = 'fieldIsRequired';
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow.isRowSelected = true;
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = new ElementRef(null);

    component.parentWbses = new Array();
    component.parentWbses.push(component.wbsRow);
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.dirty = true;
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.isRowSelected = true;
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = new ElementRef(null);

    component.parentWbses = new Array();
    component.parentWbses.push(component.wbsRow);
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.dirty = true;
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = null;
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    fixture.detectChanges();

    expect(component.wbsRow.nameLogic.errorCode).toBe('');
  });

  it('Should delete wbs', () => {
    component.wbsRow = new EditingWbsRow();

    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbsRow);
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '001';
    component.parentWbses.push(wbs);
    component.allWbses = component.parentWbses;
    component.deleteWbs();

    component.wbsRow.wbs = wbs.wbs;

    const spy = spyOn(component, 'deleteWbsFromCollection');
    component.deleteWbs();

    expect(spy).toHaveBeenCalled();
  });

  it('should be able to get levels for deletion', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    const levels = new EditingWbsRow();
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];

    component.getLevelsForDeletion(levels);
    expect(component.deleteLevels).toBeDefined();
  });
  it('On wbsHierarchy Name Focus', () => {
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.nameLogic.errorCode = '';
    component.wbsRow.codeLogic.errorCode = '';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.allWbses = [component.wbsRow, component.wbsRow];
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;
    component.wbsRow.nameLogic.setInitialValue('name');
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbsRow.isRowSelected = true;
    component.wbsHierarchyNameFocus({} as FocusEvent);
    expect(component.wbsRow.codeInput.input.nativeElement.focus).toBeTruthy();
  });

  it('should cancel the wbs items delete', () => {
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');

    component.wbsItemsDeleteConfirmCancel();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should confirm wbs item delete', () => {
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';

    const wbsItemsFacade = TestBed.inject(WbsItemsFacade);
    const deleteWbsItemSpy = spyOn(wbsItemsFacade, 'deleteWbsItem');
    const deleteWbsFromCollectionSpy = spyOn(component, 'deleteWbsFromCollection');
    component.wbsItemsDeleteConfirmOk();

    expect(deleteWbsItemSpy).toHaveBeenCalled();
    expect(deleteWbsFromCollectionSpy).toHaveBeenCalled();
  });

  it('should focus wbs Item', () => {
    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.nameLogic.setInitialValue('name');
    //component.wbsRowPageX = 1;
    //component.wbsRowPageY = 1;

    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();

    //expect(component.wbsRowPageX).toBe(1);

    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbsRow.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.allWbses = new Array<EditingWbsRow>();
    component.allWbses.push(component.wbsRow);
    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbsRow = new EditingWbsRow();
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.nameLogic.setInitialValue('name');
    //component.wbsRowPageX = 1;
    //component.wbsRowPageY = 1;
    component.wbsRow.isCreateSave = true;

    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();
  });

  // it('on WbsRow MouseDown', () => {
  //   component.onWbsRowMouseDown({ pageX: 1, pageY: 2 } as MouseEvent);
  //   fixture.detectChanges();

  //   expect(component.wbsRowPageX).toBe(1);
  //   expect(component.wbsRowPageY).toBe(2);
  // });

  it('On wbsHierarchy Name Click', () => {
    component.wbsHierarchyNameClick({} as Event);
    fixture.detectChanges();

    expect(component.wbsHierarchyNameFocusByClick).toBeTruthy();
  });

  it('should check whether the children has error', () => {
    const wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.code = '001';
    const levels = new EditingWbsRow();
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];
    expect(component.childrenHasError(levels)).toBeTruthy();

    wbs.wbs.id = '01';
    expect(component.childrenHasError(levels)).toBeFalsy();
  });

  it('On wbs cant delete', () => {
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');

    component.wbsCantDeleteConfirmOk();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('Should validate Name blur', () => {
    component.wbsRow.nameLogic.value = 'new';
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.id = '1';
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbsRow);
    expect(component.validateNameBlur()).toBeTruthy();
  });

  it('Should show confirmModal when onPromptDelete is called with true ', () => {
    component.wbsTypeClient = WbsTypeClients.estimate;
    const spy = spyOn(component.confirmModal, 'show');
    component.onPromptDelete(true);
    expect(spy).toHaveBeenCalled();
  });

  it('Should show confirmModal when onPromptDelete is called with false ', () => {
    component.wbsTypeClient = WbsTypeClients.estimate;
    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.name = 'test';
    const spy = spyOn(component.confirmModal, 'show');
    component.onPromptDelete(false);
    expect(spy).toHaveBeenCalled();
  });

  it('Should call wbs service delete once user confirm to delete in popup', () => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.wbsRow = new EditingWbsRow();
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.estimate = estimate;
    const wbsItems = component.wbsRow.estimate.wbsItems.getAll();
    //component.mepEstimate = new MEPEstimateDto();

    component.wbsRow.wbs = new WbsVM();
    component.wbsRow.wbs.wbsType = new WbsType();
    component.wbsRow.editingWbsRowParent = null;

    component.wbsTypeClient = WbsTypeClients.estimate;
    component.deleteWbsId = wbsItems[0].id;

    const wbs = new EditingWbsRow();
    wbs.nameLogic.setInitialValue('wbs1');
    wbs.estimate = estimate;
    component.parentWbses = new Array();
    component.parentWbses.push(wbs);

    component.allWbses =[];
    component.allWbses.push(wbs);
    const wbsService = TestBed.inject(WbsService);
    spyOn(wbsService, 'delete').and.returnValue(of(true));

    component.confirmDeleteOk();
    const spy = spyOn(component, 'wbsServiceDelete');
    component.wbsTypeClient = WbsTypeClients.system;
    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();

    // For confirm delete cancel
    component.confirmDeleteCancel();
  });

  it('Else part for Wbs item was deleted', () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const spy = spyOn(component, 'showSnackbar');
    component.wbsItemWasUpdated(estimate, undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  it('on focusing text input with error',()=>{
    const event = new TextInputComponent(null);
    event.textInput = new TextInputLogic();
    component.onFocus(event);

    event.textInput.errorCode = "fieldMustBeFewerChars";
    component.wbsRowItem = undefined;

    component.wbsRowItem = { nativeElement: jasmine.createSpyObj('nativeElement', ['scrollIntoView']) } as ElementRef;
    component.onFocus(event);
    expect(component.wbsRowItem.nativeElement.scrollIntoView).toBeDefined();
  });

  it ("should wbsItemWasDeleted", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new WbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);
    expect(estimate.wbsItems.length).toBe(1);

    const estimateItem = new EstimateItem(estimate, "890");
    estimate.estimateItems.add(estimateItem);
    estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

    // invalid data
    component.wbsItemWasDeleted(undefined, "123");
    expect(estimate.wbsItems.length).toBe(1);
    component.wbsItemWasDeleted(estimate, "12345678");
    expect(estimate.wbsItems.length).toBe(1);

    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    component.wbsItemWasDeleted(estimate, "567");
    expect(estimate.wbsItems.length).toBe(0);
  });

  it ("should wbsItemWasUpdated", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new WbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);

    const wbsType = new WbsType("456", "def", "def");
    const wbs = new WbsVM()
    wbs.id = "567";
    wbs.code = "hello";
    wbs.name = "Hello";
    wbs.wbsType = wbsType;

    // invalid data
    component.wbsItemWasUpdated(undefined, wbs);
    expect(wbsItem.name).toBe("wbsitem");
    
    component.wbsItemWasUpdated(estimate, wbs);
    expect(wbsItem.name).toBe("Hello");
    
  });

  it ("should wbsItemWasAdded", () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);
      expect(estimate.wbsItems.length).toBe(0);

      const wbs = new WbsVM();

      // invalid item
      component.wbsItemWasAdded(undefined, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      component.wbsItemWasAdded(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      wbs.code = "hello"
      wbs.name = "Hello"    
      wbs.wbsType = new WbsType("456", "wbstype", "wbstype");
      component.wbsItemWasAdded(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(1);

    });

});
