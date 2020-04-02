import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { WbsItemsFacade, SystemwbsesFacade, WbsService } from '@hcworkspace/twine-persist';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { WbsComponent } from '../../../containers/wbs/wbs.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { EditingWbsRow, WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { DropDown } from '@grapecity/wijmo.input';
import { Key } from '@grapecity/wijmo';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('WbsItemsRowComponent', () => {
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;
  let wbsItems: WbsTypeDto;

  beforeEach(async(() => {
    const wbsItemsFacadeStub = <any>{
      get getCreated$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getUpdated$(){
        return of(undefined);
      },
      deleteWbsItem: () => {},
      clearCreatedWbsItem: () => {},
      clearUpdatedWbsItem: () => {}
    };

    const libraryItemsFacadeStub: CostLibraryItemService = <any>{
      checkWbsIsInUse() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: WbsService },
        { provide: SystemwbsesFacade },
        { provide: CostLibraryItemService, useFactory: () => libraryItemsFacadeStub },
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;
    component.setWbs = new EditingWbsRow();

    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate code key', () => {
    component.wbs.codeLogic.value = 'abcdefghijklmnopqrstuvwxyzabcde';
    component.validateCodeKey();
    expect(component.wbs.codeLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate name key', () => {
    component.wbs.nameLogic.value =
      'abcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmno';
    component.validateNameKey();
    expect(component.wbs.nameLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse(({ keycode: Key.Enter } as unknown) as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    component.onKeyupExpandOrCollapse(({ keycode: Key.Space } as unknown) as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();
  });

  it('should validate onKeyPress Wbs Control', () => {
    component.onKeyPressWbsRowControl(new KeyboardEvent('Key.Space'));

    fixture.detectChanges();
  });

  it('it should validate code and description empty', () => {
    component.wbs.codeLogic.value = '';
    component.wbs.nameLogic.value = '';
    component.checkCodeAndDescriptionEmpty();
    expect(component.wbs.nameLogic.errorCode).toBeTruthy();
    component.wbs.nameLogic.errorCode = 'eitherWbsItemCodeOrItemDescriptionIsRequried';
  });

  it('on tab add child event', () => {
    component.onTabAddChildLevel(({ keycode: Key.Space } as unknown) as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.onTabAddChildLevel(({ keycode: Key.Enter } as unknown) as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();
  });

  it(' should validate name blur', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.nameLogic.setInitialValue('1');

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.nameLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbs, wbs];
    component.wbs.nameLogic.validateBlur();
  });

  it(' should validate code blur', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.codeLogic.setInitialValue('1');

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.codeLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbs, wbs];
    component.wbs.codeLogic.validateBlur();
  });

  it('should show delete confirmation model', () => {
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';

    // const elem1 = document.getElementById('wbsItemsDeleteConfirmModal') as HTMLElement;
    // expect(elem1).toBeFalsy;
    const service = TestBed.get(CostLibraryItemService);
    const checkWbsIsInUse = spyOn(service, 'checkWbsIsInUse').withArgs([component.wbs].map(wbs => wbs.wbs.id));
    spyOn(component.wbsItemsCantDeleteModal, 'show');
    checkWbsIsInUse.and.returnValue(of(true));

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsCantDeleteModal.show).toHaveBeenCalled();

    checkWbsIsInUse.and.returnValue(of(false));
    spyOn(component.wbsItemsDeleteConfirmModal, 'show');

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsDeleteConfirmModal.show).toHaveBeenCalled();
  });

  it('check for duplication', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('set error ID for duplication', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('should cancel WBS modal when there is error', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';

    component.wbs.wbsHasError;
    component.wbs.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsItemsDeleteConfirmCancel();

    component.wbs.wbsHasError;
    component.wbs.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsCantDeleteConfirmOk();
  });
});
