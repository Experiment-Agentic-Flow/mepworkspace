import { Component, OnInit, Input, ViewChild, OnDestroy } from '@angular/core';
import { DateTimeFormats } from 'libs/twine-libraries/src/lib/common/localization/DateTimeFormats';
import { TextInputLogic, TextInputLogicMode } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { Key } from '@grapecity/wijmo';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { PlusMinusTextInputComponent } from 'libs/twine-libraries/src/lib/common/PlusMinusTextInputComponent';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { WbsCreationComponentConsts } from '../../costlibraries/wbs-create/wbs-create.component';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../../common/modals/bs-base-modal';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-wbssettings',
  templateUrl: './wbs-settings.component.html',
  styleUrls: ['./wbs-settings.component.scss']
})
export class WbsSettingsComponent implements OnInit, OnDestroy {
  @ViewChild(PlusMinusTextInputComponent, { static: false }) child: PlusMinusTextInputComponent;
  @ViewChild('wbsTypeNameInput', { static: false }) wbsTypeNameInput: TextInputComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal', { static: false }) wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;

  wbsType: WbsTypeVM;
  wbsHierarchies: WbsTypeVM[] = [];
  @Input('wbsSettingsData') set setWbsSettingsData(value: WbsSettingsVM) {
    if (value != null) {
      this.loadWbsSettingsData(value, false);
    }
  }

  loadWbsSettingsData(value: WbsSettingsVM, isValidateBlur: boolean) {
    this.wbsType = value.wbsTypeData;
    this.wbsHierarchies = value.wbsHierarchies;
    this.lastModified = value.lastModified;
    this.lastModifiedBy = value.lastModifiedBy;

    if (this.wbsType && this.wbsType.name) {
      this.name.setInitialValue(this.wbsType.name);
    }

    if (this.wbsHierarchies && this.wbsHierarchies.length > 0) {
      this.numberOfLevelsLogic.setInitialValue(this.wbsHierarchies.length);
      this.levels = (this.wbsHierarchies as WbsTypeVM[]).map((wt, index) => {
        const hierarchyLevel = new HierarchyLevel();
        hierarchyLevel.id = wt.id;
        hierarchyLevel.nameLogic.setInitialValue(wt.name);
        hierarchyLevel.levelNo = index + 1;
        return hierarchyLevel;
      });
    }

    if(isValidateBlur){
      this.validateNameBlur();
    }
  }

  public name = new TextInputLogic();
  public numberOfLevelsLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  public levels: HierarchyLevel[] = [];
  private idNameWbs: { [id: string]: string } = {};

  onlineFocused: boolean = false;
  lastModified: Date;
  lastModifiedBy: string;

  public consts = WbsCreationComponentConsts;
  private ngUnsubscrbe = new Subject();

  constructor(
    public readonly dateTimeFormats: DateTimeFormats,
    public systemWbsesFacade: SystemwbsesFacade,
    public wbsItemsFacade: WbsItemsFacade,
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService
  ) {}

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe(
      (data: any[]) => {
        for (let i = 0; i < data.length; i++) {
          this.idNameWbs[data[i].id] = data[i].name;
        }
      },
      error => console.log('Error grtting Wbs Types', error)
    );

    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe(updatedWbsType => {
      if (this.wbsType && updatedWbsType) {
        this.lastModified = updatedWbsType.lastModified;
        this.lastModifiedBy = updatedWbsType.lastModifiedBy;

        if (this.wbsType.id === updatedWbsType.id) {
          this.wbsType.name = updatedWbsType.name;
          this.wbsType.isOnline = updatedWbsType.isOnline;
          this.name.setInitialValue(this.wbsType.name);
        } else {
          let index = this.wbsHierarchies.findIndex(wh => wh.id === updatedWbsType.id);
          if (index > -1) {
            this.wbsHierarchies[index].name = updatedWbsType.name;
            this.levels[index].nameLogic.setInitialValue(updatedWbsType.name);
            this.levels[index].nameLogic.dirty = false;
          }
        }
      }

      this.systemWbsesFacade.clearUpdatedWbsType();
    });

    this.wbsItemsFacade.getUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe(updatedWbs => {
      if (updatedWbs) {
        this.lastModified = updatedWbs.lastModified;
        this.lastModifiedBy = updatedWbs.lastModifiedBy;
        this.wbsItemsFacade.clearUpdatedWbsItem();
      }
    });

    this.systemWbsesFacade.updateError$.subscribe(error => {
      if (error != null && error.status === 409) {
        this.name.errorCode = 'wbsAlreadyExists';
        this.name.focused = true;
        this.systemWbsesFacade.clearWbsTypeUpdateError();
      }
    });

    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
  }

  ngOnDestroy() {
    this.ngUnsubscrbe.next();
    this.ngUnsubscrbe.complete();
    this.systemWbsesFacade.clearUpdatedWbsType();
    this.wbsItemsFacade.clearUpdatedWbsItem();
 
    this.systemWbsesFacade.clearWbsTypeUpdateError();
  }

  get toolTipWbsName() {
    return this.name.hasValue ? this.name.value : '';
  }

  beginEdit() {
    setTimeout(() => {
      if (this.wbsTypeNameInput != null && this.wbsTypeNameInput.input && this.wbsTypeNameInput.input.nativeElement) {
        this.wbsTypeNameInput.input.nativeElement.focus();
      }
    });
  }

  onTabKeyEvent(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.beginEdit();
    }
  }

  validateNameKey(): boolean {
    if (this.name.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.name.errorCode = 'fieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue) {
      this.name.setValueDirect(this.name.value != null ? this.name.value.trim() : '');
      this.name.errorCode = 'fieldIsRequired';
      return false;
    }

    this.name.setValueDirect(this.name.value.trim());

    if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.wbsHierarchyName) {
      this.name.errorCode = 'fieldMustBeMoreChars';
      this.name.errorArgs = { minLength: this.consts.minLengths.wbsHierarchyName };
      return false;
    }

    if (this.name.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.name.errorCode = 'fieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    let nameInUse1 = false;
    if (this.idNameWbs) {
      for (let id in this.idNameWbs) {
        if (
          id !== this.wbsType.id &&
          this.idNameWbs[id].trim().toLowerCase() === this.name.value.trim().toLowerCase()
        ) {
          nameInUse1 = true;
          break;
        }
      }
      this.name.errorCode = nameInUse1 ? 'wbsAlreadyExists' : '';
    }

    if (!nameInUse1) {
      //Set it Back
      this.name.value = this.name.value.trim();
    }
    return !nameInUse1;
  }

  changeName() {
    this.saveSettings();
  }

  toggleOnline($event) {
    this.wbsType.isOnline = $event;
    if (!this.wbsType.isOnline) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(this.wbsType.id).subscribe(result => {
        if (result) {
          setTimeout(() => {
            this.wbsType.isOnline = !$event;
          }, 0);

          this.showCantChangeOnlineModal();
        } else {
          //this.wbsType.isOnline = $event;
          this.saveSettings();
        }
      });
    }
    else {
      this.saveSettings();
    }
  }

  onKeyUpOnline(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter) {
      this.toggleOnline(!this.wbsType.isOnline);
    }
  }

  private showCantChangeOnlineModal() {
    if (this.wbsTypeCantChangeOnlineModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineTitle');
      data.paragraphs = [this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineDescription')];

      data.okText = this.translation.translate('ok');

      this.wbsTypeCantChangeOnlineModal.init(data);
      this.wbsTypeCantChangeOnlineModal.show();
    }
  }

  onSaveHierarchy() {
    this.saveSettings();
  }

  get getHierarchyError() {
    return this.levels.any(level => level.nameLogic.hasError);
  }

  saveSettings() {
    if (this.name.hasError || this.getHierarchyError) return;

    const patch = new JsonPatch();
    patch.replace('/name', this.name.value.trim());
    patch.replace('/isOnline', this.wbsType.isOnline);
    this.systemWbsesFacade.updateWbsType(this.wbsType.id, patch);

    for (let level of this.levels.filter(level => level.nameLogic.dirty)) {
      const patchLevel = new JsonPatch();
      patchLevel.replace('/name', level.name);
      this.systemWbsesFacade.updateWbsType(level.id, patchLevel);
    }
  }
}

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNo: number;
  get label(): string {
    return 'Hierarchy Level ' + this.levelNo;
  }

  get name() {
    return this.nameLogic.hasValue ? this.nameLogic.value.trim() : undefined;
  }
}

export class WbsSettingsVM {
  wbsTypeData: WbsTypeVM;
  wbsHierarchies: WbsTypeVM[];
  lastModified: Date;
  lastModifiedBy: string;
}
