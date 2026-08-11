import { Component, OnInit, Input, ViewChild, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { FormatDatePipe, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService, TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import {
  WbsTypeClients,
  WbsHierarchy,
  WbsType,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { HierarchyLevel } from '../../hierarchy-level';
import { WbsCreationComponentConsts } from '../../wbs-creation-component-consts';
import { WbsHierarchySettings } from '../../wbs-hierarchy-settings';
import {
  BaseModalData,
  BsSimpleModalComponent,
  KeyboardEventKey,
  PlusMinusTextInputComponent,
  TextInputComponent,
  TextInputLogic,
  TextInputLogicMode,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  AttributeListPanelComponent,
  Attribute,
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WbsSettingsLevelComponent } from './wbs-settings-level/wbs-settings-level.component';

@Component({
  selector: 'twineworkspace-wbssettings',
  templateUrl: './wbs-settings.component.html',
  styleUrls: ['./wbs-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslocoDirective,
    TextInputComponent,
    AttributeListPanelComponent,
    Attribute,
    NgClass,
    FormsModule,
    WbsSettingsLevelComponent,
    BsSimpleModalComponent,
    FormatDatePipe,
    TranslocoPipe,
  ],
})
export class WbsSettingsComponent implements OnInit, OnDestroy {
  @ViewChild(PlusMinusTextInputComponent) child: PlusMinusTextInputComponent;
  @ViewChild('wbsTypeNameInput') wbsTypeNameInput: TextInputComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal') wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;

  wbsHierarchy: WbsHierarchy;
  wbsTypes: WbsType[] = [];
  estimateWbs = false;
  showSpace = false;

  public nameLogic = new TextInputLogic();
  public numberOfLevelsLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  public levels: HierarchyLevel[] = [];
  private allBareWbsHierarchies: { id: string; name: string; wbsTypeClient: WbsTypeClients; clientId: string }[]; // this is just so we can check for duplicate name // WbsHierarchy[]
  onlineFocused = false;
  lastModified: Date;
  lastModifiedBy: string;
  duplicatedName: string;

  wbsTypeIsOnline: boolean;

  public consts = WbsCreationComponentConsts;
  private ngUnsubscrbe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;

  @Input('wbsSettingsData') set setWbsSettingsData(value: WbsHierarchySettings) {
    if (value != undefined) {
      this.loadWbsSettingsData(value, false);
    }
  }

  loadWbsSettingsData(value: WbsHierarchySettings, isValidateBlur: boolean) {
    this.wbsHierarchy = value.wbsHierarchy;
    this.wbsTypes = value.wbsTypes;
    this.duplicatedName = undefined;
    this.wbsTypeIsOnline = this.wbsHierarchy.isOnline;

    if (!this.lastModified && !this.lastModifiedBy) {
      this.lastModified = value.lastModified;
      this.lastModifiedBy = value.lastModifiedBy;
    }

    if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate) {
      this.estimateWbs = true;
    }

    if (this.wbsHierarchy && this.wbsHierarchy.name) {
      this.nameLogic.setInitialValue(this.wbsHierarchy.name);
    }

    if (this.wbsTypes && this.wbsTypes.length > 0) {
      this.numberOfLevelsLogic.setInitialValue(this.wbsTypes.length);
      this.levels = this.wbsTypes.map((wt, index) => {
        const hierarchyLevel = new HierarchyLevel();
        hierarchyLevel.id = wt.id;
        hierarchyLevel.nameLogic.setInitialValue(wt.name);
        hierarchyLevel.levelNumber = index + 1;
        return hierarchyLevel;
      });
    }

    if (isValidateBlur) {
      this.validateNameBlur();
    }
  }

  constructor(
    public wbsLoadSave: WbsLoadSaveService,
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngOnInit() {
    this.wbsLoadSave
      .getBareWbsHierarchies()
      .pipe(takeUntil(this.ngUnsubscrbe))
      .subscribe((wbsHierarchies) => {
        this.allBareWbsHierarchies = wbsHierarchies ?? [];
      });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((update) => {
      if (update) {
        this.wbsLoadSave.clearUpdatedWbsType();
      }
    });

    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((update) => {
      if (update) {
        this.wbsHierarchyUpdate(update);
      }
    });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((update) => {
      if (update) {
        this.duplicatedName = undefined;
        this.lastModified = update.wbsItem.lastModified;
        this.lastModifiedBy = update.wbsItem.lastModifiedBy;
      }
    });

    this.wbsLoadSave.wbsHierarchyUpdateFailed$.subscribe((failure) => {
      if (failure) {
        if (failure.id == this.wbsHierarchy.id) {
          if (failure.error.status === 409) {
            this.duplicatedName = this.nameLogic.value;
            this.nameLogic.errorCode = 'wbsAlreadyExists';
            this.nameLogic.focused = true;
            this.wbsLoadSave.clearUpdateWbsTypeFailed();
          }
        }
        this.wbsLoadSave.clearUpdateWbsHierarchyFailed();
      }
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((deleted) => {
      if (deleted) {
        this.lastModified = new Date();
      }
    });

    this.nameLogic.validateKey = () => this.validateNameKey();
    this.nameLogic.validateBlur = () => this.validateNameBlur();
  }

  wbsHierarchyUpdate(update: { wbsHierarchy: WbsHierarchy; patch: JsonPatch }) {
    if (this.wbsHierarchy && update.wbsHierarchy) {
      this.lastModified = update.wbsHierarchy.lastModified;
      this.lastModifiedBy = update.wbsHierarchy.lastModifiedBy;

      if (this.wbsHierarchy.id === update.wbsHierarchy.id) {
        if (update.patch.items.some((item) => item.path.includes('isOnline'))) {
          if (update.wbsHierarchy.isOnline) {
            this.showSnackbar(
              this.translation.translate('libraries.systemLevelTables.snackBar.successfullySetToOnline'),
              SnackbarEntryActionType.None,
              SnackbarEntryMessageType.Success,
              undefined
            );
          } else {
            this.showSnackbar(
              this.translation.translate('libraries.systemLevelTables.snackBar.successfullySetToOffline'),
              SnackbarEntryActionType.None,
              SnackbarEntryMessageType.Success,
              undefined
            );
          }
        }

        if (this.nameLogic.hasError) {
          this.wbsHierarchy.isOnline = update.wbsHierarchy.isOnline;
          this.wbsTypeIsOnline = update.wbsHierarchy.isOnline;
          this.nameLogic.setInitialValue(this.nameLogic.value);
        } else {
          this.wbsHierarchy.name = update.wbsHierarchy.name;
          this.wbsHierarchy.isOnline = update.wbsHierarchy.isOnline;
          this.wbsTypeIsOnline = update.wbsHierarchy.isOnline;
          this.nameLogic.setInitialValue(this.wbsHierarchy.name);
        }
      } else {
        const index = this.wbsTypes.findIndex((wh) => wh.id === update.wbsHierarchy.id);
        if (index > -1) {
          this.wbsTypes[index].name = update.wbsHierarchy.name;
          this.levels[index].nameLogic.setInitialValue(update.wbsHierarchy.name);
          this.levels[index].nameLogic.dirty = false;
        }
      }
    }
  }

  languageChanged() {
    this.numberOfLevelsLogic.localeChanged();
  }

  ngOnDestroy() {
    this.ngUnsubscrbe.next();
    this.ngUnsubscrbe.complete();
    this.translationLanguageChanged.destroy();
  }

  get toolTipWbsName() {
    return this.nameLogic.hasValue ? this.nameLogic.value : '';
  }

  beginEdit() {
    setTimeout(() => {
      if (
        this.wbsTypeNameInput != undefined &&
        this.wbsTypeNameInput.input &&
        this.wbsTypeNameInput.input.nativeElement
      ) {
        if (this.wbsTypeNameInput.input.nativeElement.setSelectionRange) {
          const len = this.wbsTypeNameInput.input.nativeElement.value.length;
          this.wbsTypeNameInput.input.nativeElement.setSelectionRange(len, len);
          this.wbsTypeNameInput.input.nativeElement.focus();
        }
      }
    });
  }

  onTabKeyEvent(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.beginEdit();
    }
  }

  validateNameKey(): boolean {
    if (this.nameLogic.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    this.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.nameLogic.hasValue) {
      this.nameLogic.setValueDirect(this.nameLogic.value != undefined ? this.nameLogic.value.trim() : '');
      this.nameLogic.errorCode = 'fieldIsRequired';
      return false;
    }

    this.nameLogic.setValueDirect(this.nameLogic.value.trim());

    if (this.nameLogic.value.length > 0 && this.nameLogic.value.length < this.consts.minLengths.wbsHierarchyName) {
      this.nameLogic.errorCode = 'fieldMustBeMoreChars';
      this.nameLogic.errorArgs = { minLength: this.consts.minLengths.wbsHierarchyName };
      return false;
    }

    if (this.nameLogic.value.length > this.consts.maxLengths.wbsHierarchyName) {
      this.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.wbsHierarchyName };
      return false;
    }

    let nameInUse1 = false;
    if (this.allBareWbsHierarchies) {
      for (let ix = 0; ix < this.allBareWbsHierarchies.length; ++ix) {
        const wbsHierarchy = this.allBareWbsHierarchies[ix];
        if (
          wbsHierarchy.id !== this.wbsHierarchy.id &&
          (wbsHierarchy.clientId === this.wbsHierarchy.clientId || // both are system, or both in same estimate
            (!wbsHierarchy.clientId && this.wbsHierarchy.clientId) || // this estimate has same as in system
            (wbsHierarchy.clientId && !this.wbsHierarchy.clientId)) && // this system same as in an estimate
          FieldUtils.toLocaleLowerCase(wbsHierarchy.name.trim()) ===
            FieldUtils.toLocaleLowerCase(this.nameLogic.value.trim())
        ) {
          nameInUse1 = true;
          break;
        }
      }
      this.nameLogic.errorCode = nameInUse1 ? 'wbsAlreadyExists' : '';
    }

    //Added for MEPTW-2987
    if (!nameInUse1 && this.nameLogic.value === this.duplicatedName) {
      this.nameLogic.errorCode = 'wbsAlreadyExists';
      return false;
    }

    if (!nameInUse1) {
      //Set it Back
      this.nameLogic.value = this.nameLogic.value.trim();
    }
    return !nameInUse1;
  }

  changeName() {
    if (!this.nameLogic.hasError && this.wbsHierarchy.name !== this.nameLogic.value) {
      this.saveSettings();
    }
  }

  toggleOnline($event) {
    this.wbsHierarchy.isOnline = $event;
    if (!this.wbsHierarchy.isOnline) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(this.wbsHierarchy.id).subscribe(
        (result) => {
          if (result) {
            setTimeout(() => {
              this.wbsHierarchy.isOnline = !$event;
            }, 0);

            this.showCantChangeOnlineModal();
          } else {
            //this.wbsType.isOnline = $event;
            this.saveSettings();
          }
        },
        (error) => {
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.updatingOnline'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error,
            undefined
          );
        }
      );
    } else {
      this.saveSettings();
    }
  }

  onKeyUpOnline(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter) {
      this.toggleOnline(!this.wbsHierarchy.isOnline);
    }
  }

  private showCantChangeOnlineModal() {
    if (this.wbsTypeCantChangeOnlineModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.cantChangeWbsOfflineDescription'),
      ];

      data.okText = this.translation.translate('ok');

      this.wbsTypeCantChangeOnlineModal.init(data);
      this.wbsTypeCantChangeOnlineModal.show();
    }
  }

  onSaveHierarchy() {
    this.saveSettings();
  }

  get getHierarchyError() {
    return this.levels.some((level) => level.nameLogic.hasError);
  }

  saveSettings() {
    const patch = new JsonPatch();
    const newWbsName = this.nameLogic.value.trim();
    if (this.wbsHierarchy.name !== newWbsName && !this.nameLogic.hasError) {
      const oldWbsName = this.wbsHierarchy.name;

      patch.replace('/name', newWbsName);
      this.wbsHierarchy.name = newWbsName;
      //this.wbsTypeNotifier.itemsUpdated.emit({ wbsTypeId: this.wbsHierarchy.id, changeType: ChangeType.Update,  fieldName: FieldPath.nameof<WbsType>("name"), oldValue: oldWbsName, newValue: newWbsName});

      // in case we trimmed of some spaces, update UI
      if (this.nameLogic.value != newWbsName) {
        this.nameLogic.setValueDirect(newWbsName);
      }
    }
    patch.replace('/isOnline', this.wbsHierarchy.isOnline);
    this.wbsLoadSave.updateWbsHierarchy(this.wbsHierarchy, patch);

    this.levels.forEach((level, ix) => {
      if (level.nameLogic.dirty && !level.nameLogic.hasError) {
        const wbsType = this.wbsTypes[ix];
        const oldWbsName = wbsType.name;
        const newWbsName = level.nameLogic.value.trim();
        if (oldWbsName != newWbsName) {
          const patchLevel = new JsonPatch();
          patchLevel.replace('/name', newWbsName);
          wbsType.name = newWbsName;

          this.wbsLoadSave.updateWbsType(wbsType, patchLevel);
          // in case we trimmed of some spaces, update UI
          if (level.nameLogic.value != newWbsName) {
            level.nameLogic.setValueDirect(newWbsName);
          }
        }
      }
    });
  }

  showSpaceAndScrollDown(value: boolean) {}

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType: SnackbarEntryMessageType,
    data: any
  ) {
    this._snackbarService.show('Cost library', messageType, messageId, SnackbarEntryActionType.None);
  }
}
