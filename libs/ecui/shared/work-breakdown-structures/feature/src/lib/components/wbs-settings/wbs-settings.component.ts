import { Component, OnInit, Input, ViewChild, OnDestroy } from '@angular/core';
import { ChangeType, FieldPath, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  WbsTypeClients,
  WbsItemsFacade,
  HierarchyLevel,
  WbsCreationComponentConsts,
  WbsSettingsVM,
  WbsType as WbsTypeVM,
  WbsTypeDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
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
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchyNotifier, WbsTypeNotifier } from "../../containers/wbs/wbs.component";

@Component({
  selector: 'twineworkspace-wbssettings',
  templateUrl: './wbs-settings.component.html',
  styleUrls: ['./wbs-settings.component.scss'],
})
export class WbsSettingsComponent implements OnInit, OnDestroy {
  @ViewChild(PlusMinusTextInputComponent) child: PlusMinusTextInputComponent;
  @ViewChild('wbsTypeNameInput') wbsTypeNameInput: TextInputComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal') wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;

  wbsType: WbsTypeVM;
  wbsTypes: WbsTypeVM[] = [];
  estimateWbs = false;
  showSpace = false;

  public nameLogic = new TextInputLogic();
  public numberOfLevelsLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  public levels: HierarchyLevel[] = [];
  private allWbsTypes: WbsTypeDto[];
  onlineFocused = false;
  lastModified: Date;
  lastModifiedBy: string;
  duplicatedName: string;

  wbsTypeIsOnline: boolean;

  public consts = WbsCreationComponentConsts;
  private ngUnsubscrbe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;

  @Input('wbsSettingsData') set setWbsSettingsData(value: WbsSettingsVM) {
    if (value != undefined) {
      this.loadWbsSettingsData(value, false);
    }
  }

  loadWbsSettingsData(value: WbsSettingsVM, isValidateBlur: boolean) {
    this.wbsType = value.wbsHierarchy;
    this.wbsTypes = value.wbsTypes;
    this.duplicatedName = undefined;
    this.wbsTypeIsOnline = this.wbsType.isOnline;

    if (!this.lastModified && !this.lastModifiedBy) {
      this.lastModified = value.lastModified;
      this.lastModifiedBy = value.lastModifiedBy;
    }

    if (this.wbsType.wbsTypeClient === WbsTypeClients.estimate) {
      this.estimateWbs = true;
    }

    if (this.wbsType && this.wbsType.name) {
      this.nameLogic.setInitialValue(this.wbsType.name);
    }

    if (this.wbsTypes && this.wbsTypes.length > 0) {
      this.numberOfLevelsLogic.setInitialValue(this.wbsTypes.length);
      this.levels = (this.wbsTypes as WbsTypeVM[]).map((wt, index) => {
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
    public systemWbsesFacade: SystemwbsesFacade,
    public wbsItemsFacade: WbsItemsFacade,
    public wbsTypeNotifier: WbsTypeNotifier,
    private wbsHierarchyNotifier: WbsHierarchyNotifier,        
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngOnInit() {
    this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe(
      (data) => {
        this.allWbsTypes = data;
      },
      (error) => console.log('Error getting Wbs Types', error)
    );

    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((updatedWbsType) => {
      if (this.wbsType && updatedWbsType) {
        this.lastModified = updatedWbsType.lastModified;
        this.lastModifiedBy = updatedWbsType.lastModifiedBy;

        if (this.wbsType.id === updatedWbsType.id) {
          if (this.wbsTypeIsOnline != updatedWbsType.isOnline) {
            if (updatedWbsType.isOnline) {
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
            this.wbsType.isOnline = updatedWbsType.isOnline;
            this.wbsTypeIsOnline = updatedWbsType.isOnline;
            this.nameLogic.setInitialValue(this.nameLogic.value);
          } else {
            this.wbsType.name = updatedWbsType.name;
            this.wbsType.isOnline = updatedWbsType.isOnline;
            this.wbsTypeIsOnline = updatedWbsType.isOnline;
            this.nameLogic.setInitialValue(this.wbsType.name);
          }
        } else {
          const index = this.wbsTypes.findIndex((wh) => wh.id === updatedWbsType.id);
          if (index > -1) {
            this.wbsTypes[index].name = updatedWbsType.name;
            this.levels[index].nameLogic.setInitialValue(updatedWbsType.name);
            this.levels[index].nameLogic.dirty = false;
          }
        }
      }
    });

    this.wbsItemsFacade.getUpdated$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((updatedWbs) => {
      if (updatedWbs) {
        this.duplicatedName = undefined;
        this.lastModified = updatedWbs.lastModified;
        this.lastModifiedBy = updatedWbs.lastModifiedBy;
        this.wbsItemsFacade.clearUpdatedWbsItem();
      }
    });

    this.systemWbsesFacade.updateError$.subscribe((error) => {
      if (error != undefined && error.status === 409) {
        this.duplicatedName = this.nameLogic.value;
        this.nameLogic.errorCode = 'wbsAlreadyExists';
        this.nameLogic.focused = true;
        this.systemWbsesFacade.clearWbsTypeUpdateError();
      }
    });

    this.wbsItemsFacade.deletedWbsItem$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe((id) => {
      if (id) {
        this.lastModified = new Date();
      }
    });

    this.nameLogic.validateKey = () => this.validateNameKey();
    this.nameLogic.validateBlur = () => this.validateNameBlur();
  }

  languageChanged() {
    this.numberOfLevelsLogic.localeChanged();
  }

  ngOnDestroy() {
    this.ngUnsubscrbe.next();
    this.ngUnsubscrbe.complete();
    this.systemWbsesFacade.clearUpdatedWbsType();
    this.wbsItemsFacade.clearUpdatedWbsItem();

    this.systemWbsesFacade.clearWbsTypeUpdateError();
    this.translationLanguageChanged.destroy();
  }

  get toolTipWbsName() {
    return this.nameLogic.hasValue ? this.nameLogic.value : '';
  }

  beginEdit() {
    setTimeout(() => {
      if (this.wbsTypeNameInput != undefined && this.wbsTypeNameInput.input && this.wbsTypeNameInput.input.nativeElement) {
        if(this.wbsTypeNameInput.input.nativeElement.setSelectionRange) {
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
    if (this.allWbsTypes) {
      for (let ix = 0; ix < this.allWbsTypes.length; ++ix) {
        const wbsType = this.allWbsTypes[ix];
        if (
          wbsType.id !== this.wbsType.id &&
          (wbsType.clientId === this.wbsType.clientId || // both are system, or both in same estimate
           !wbsType.clientId && this.wbsType.clientId || // this estimate has same as in system
           wbsType.clientId && !this.wbsType.clientId) && // this system same as in an estimate
           FieldUtils.toLocaleLowerCase(wbsType.name.trim()) === FieldUtils.toLocaleLowerCase(this.nameLogic.value.trim())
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
    if (!this.nameLogic.hasError && this.wbsType.name !== this.nameLogic.value) {
      this.saveSettings();
    }
  }

  toggleOnline($event) {
    this.wbsType.isOnline = $event;
    if (!this.wbsType.isOnline) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(this.wbsType.id).subscribe(
        (result) => {
          if (result) {
            setTimeout(() => {
              this.wbsType.isOnline = !$event;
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
      this.toggleOnline(!this.wbsType.isOnline);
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
    return this.levels.any((level) => level.nameLogic.hasError);
  }

  saveSettings() {
    const patch = new JsonPatch();
    const newWbsName = this.nameLogic.value.trim();
    if (this.wbsType.name !== newWbsName && !this.nameLogic.hasError) {
      const oldWbsName = this.wbsType.name;
      
      patch.replace('/name', newWbsName);
      this.wbsType.name = newWbsName;
      this.wbsTypeNotifier.itemsUpdated.emit({ wbsTypeId: this.wbsType.id, changeType: ChangeType.Update,  fieldName: FieldPath.nameof<WbsTypeVM>("name"), oldValue: oldWbsName, newValue: newWbsName});

      // in case we trimmed of some spaces, update UI 
      if (this.nameLogic.value != newWbsName)
        this.nameLogic.setValueDirect(newWbsName);
    }
    patch.replace('/isOnline', this.wbsType.isOnline);
    this.systemWbsesFacade.updateWbsType(this.wbsType.id, patch);

    this.levels.forEach((level, ix) => {
      if (level.nameLogic.dirty && !level.nameLogic.hasError) {
        const wbsType = this.wbsTypes[ix];
        const oldWbsName = wbsType.name;
        const newWbsName = level.nameLogic.value.trim();
        if (oldWbsName != newWbsName) {
          const patchLevel = new JsonPatch();
          patchLevel.replace('/name', newWbsName);
          wbsType.name = newWbsName;
          
          this.wbsTypeNotifier.itemsUpdated.emit({ wbsTypeId: wbsType.id, changeType: ChangeType.Update,  fieldName: FieldPath.nameof<WbsTypeVM>("name"), oldValue: oldWbsName, newValue: newWbsName});
          this.systemWbsesFacade.updateWbsType(level.id, patchLevel);
          // in case we trimmed of some spaces, update UI 
          if (level.nameLogic.value != newWbsName)
            level.nameLogic.setValueDirect(newWbsName);          
        }
      }
    });
  }

  showSpaceAndScrollDown(value: boolean) {
    // this.showSpace = value;
    // setTimeout(() => {
    //   if (value) {
    //     const panel = document.getElementById('panel-content');
    //     if (panel && Object.keys(panel).length > 0) {
    //       panel.scrollTop = panel.scrollHeight;
    //     }
    //   }
    // }, 0);
  }
  
  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, messageType:SnackbarEntryMessageType, data: any) {
    this._snackbarService.show(
      'Cost library',
      messageType,
      messageId,
      SnackbarEntryActionType.None
    );
  }
}
