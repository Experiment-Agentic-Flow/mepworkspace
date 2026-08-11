import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  EventEmitter,
  Output,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { takeUntil } from 'rxjs/operators';
import {
  TextInputLogic,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarService,
  UiCommonModule,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { FieldUtils, FileHelper, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import {
  LibraryData,
  AssembliesFacade,
  Assembly,
  AssemblyToggleItem,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Subject } from 'rxjs';
import { AssemblyDto, CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';

// This is a poorly named component.  It should (at minumum) be EditAssemblyHeaderComponent and
// <edit-assembly-header>, that is to say, not use the plural.  It should be renamed at some point.
//
// But I also don't understand why the edit-assemblies-header is not a child of the EditAssembliesContainerComponent
//
@Component({
  selector: 'edit-assemblies-header',
  templateUrl: './edit-assemblies-header.component.html',
  styleUrls: ['./edit-assemblies-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, TranslocoModule, UiCommonModule, UtilsCommonModule],
})
export class EditAssembliesHeaderComponent implements OnInit, OnDestroy {
  @Input() library: LibraryData;

  assemblyNameLogic: TextInputLogic;
  assemblyCodeLogic: TextInputLogic;
  assembly = new Assembly();
  fileRemoved: boolean;

  assemblyCards: { key: keyof AssemblyToggleItem; text: string }[] = [
    {
      key: 'assemblyMember',
      text: this.translate('createAssembly.assemblyMembersCheckboxLabel'),
    },
    {
      key: 'variable',
      text: this.translate('createAssembly.variablesCheckboxLabel'),
    },
    {
      key: 'workBreakdowns',
      text: this.translate('createAssembly.wbsCheckboxLabel'),
    },
    {
      key: 'formula',
      text: this.translate('createAssembly.assemblyFormulaCheckboxLabel'),
    },
  ];

  checkedAssemblyItemsKeys: string[] = [];
  memo = '';
  accept = FileHelper.acceptImageExts;
  file: any;
  public imgSrc: string;
  private readonly _reader = new FileReader();
  assemblyToggleItem = new AssemblyToggleItem();
  assemblyNameMax = AssemblyDto.constraints.description.maxLength;
  assemblyCodeMax = AssemblyDto.constraints.code.maxLength;
  memoMax: number = AssemblyDto.constraints.note.maxLength;
  assemblyKeys: { code: string; description: string }[];
  imageId: string;

  @Output() assemblyNameError = new EventEmitter<boolean>();
  @Output() assemblyChanged = new EventEmitter<Assembly>();
  @Output() assemblyToggle = new EventEmitter<AssemblyToggleItem>();
  @Output() itemsLoaded = new EventEmitter<{ showLoader: boolean; isImageUploaded: boolean }>();

  @ViewChild('myFileInput') myFileInput: ElementRef;
  private ngUnSubscribe = new Subject<void>();

  @Input('assembly') set setAssembly(assembly: Assembly) {
    if (assembly) {
      this.assembly = assembly;
      this.assemblyNameLogic.value = this.assembly.description;
      this.assemblyCodeLogic.value = this.assembly.code;
      this.memo = this.assembly.note;
      //this.imgSrc = this.assembly.imageId;
    }
  }

  constructor(
    private assembliesFacade: AssembliesFacade,
    private translation: TranslocoService,
    public assemblyService: CostLibraryAssemblyService,
    private readonly _snackbarService: SnackbarService,
    private router: Router
  ) {
    this.assemblyNameLogic = new TextInputLogic();
    this.assemblyCodeLogic = new TextInputLogic();
    // When the image is loaded we will set it as source of our img tag
    this._reader.onloadend = () => (this.imgSrc = this.getSourceFromReader());
    this.checkedAssemblyItemsKeys.push(this.assemblyCards[0].key, this.assemblyCards[1].key, this.assemblyCards[2].key);
  }

  ngOnInit() {
    this.assemblyNameLogic.validatorBlur = () => this.validateAssemblyNameBlur();
    this.assemblyNameLogic.validatorKey = () => this.validateAssemblyNameKey();

    this.assemblyCodeLogic.validatorBlur = () => this.validateAssemblyCodeBlur();
    this.assemblyCodeLogic.validatorKey = () => this.validateAssemblyCodeKey();

    // if(!this.assemblyName.value) {
    //   this.isDisabledCheckbox = true
    // } else {
    //   this.isDisabledCheckbox = false
    // }

    this.assembliesFacade.createdAssembly$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((createdAssembly) => {
      if (createdAssembly) {
        const systemWbsItems = [];
        this.library.wbsHierarchies.forEach((wh) =>
          wh.wbsTypes.forEach((wt) => wt.wbsItems.forEach((wi) => systemWbsItems.push(wi)))
        );
        this.assembly = new Assembly();
        this.assembly.loadFromDto(createdAssembly, systemWbsItems, this.library.items);
        this.assemblyChanged.emit(this.assembly);
      }
    });

    /* we handle this.assembliesFacade?.createAssemblyError$ in the EditAssembliesContainerComponent
    this.assembliesFacade?.createAssemblyError$?.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.creatingAssembly'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
      }
    });
    */

    this.assembliesFacade.loadAssembliesByLibraryId(this.library.id);
    this.assembliesFacade.assembliesByLibraryId$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((assemblies) => {
      if (assemblies) {
        // we only use the list of assemblies to check for key collision
        this.assemblyKeys = assemblies.map((a) => {
          return { code: a.code, description: a.description };
        });
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        if (this.assembly.isNewAssembly) {
          return;
        } else {
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.gettingAssemblyDatasByCLId'),
            SnackbarEntryMessageType.Error,
            SnackbarEntryActionType.None
          );
        }
        this.assembliesFacade.clearAssemblyError();
      }
    });

    this.assembliesFacade.loadAssembliesError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadAllAssemblies'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
        this.assembliesFacade.clearAssemblyError();
      }
    });

    this.assembliesFacade.uploadedImage$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((imageId) => {
      if (imageId) {
        this.itemsLoaded.emit({ showLoader: false, isImageUploaded: true });
        this.assembly.imageId = imageId;
        if (this.file) {
          this.assembly.imageName = this.file.name;
        }
        this.updateAssembly();
      }
    });

    this.assembliesFacade?.uploadedImageError$?.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.uploadingImage'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
      }
    });

    this.assembliesFacade.deletedImage$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(
      (isDeleted) => {
        if (isDeleted) {
          this.itemsLoaded.emit({ showLoader: false, isImageUploaded: true });
          this.assembly.imageId = null;
          this.assembly.imageName = null;
        }
      },
      (error) => {
        // stop spinner on error
        this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
      }
    );

    this.assembliesFacade?.deletedImageError$?.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.deletingImage'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
      }
    });

    if (this.assembly.imageId) {
      this.itemsLoaded.emit({ showLoader: true, isImageUploaded: false });
      this.assembliesFacade.downloadImage(this.assembly.imageId);
    }
    this.assembliesFacade.downloadedImage$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((imageArray) => {
      if (imageArray !== undefined) {
        this.itemsLoaded.emit({ showLoader: false, isImageUploaded: true });
        this.imgSrc = 'data:image/png;base64,' + imageArray;
      }
    });

    this.assembliesFacade?.downloadedImageError$?.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.downloadingImage'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
      }
    });

    // Publish the initial toggle state to the parent once, instead of on every
    // change-detection pass (the old isChecked side effect).
    this.emitAssemblyToggle();
  }

  ngOnDestroy() {
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.assembliesFacade.clearAssembly();
  }

  public translate(key: string): string {
    return this.translation.translate('costLibrary.' + key);
  }

  assemblyNameEditingComplete() {
    if (this.assembly.description !== this.assemblyNameLogic.value) {
      this.createOrUpdateAssembly();
    }
  }

  assemblyCodeEditingComplete() {
    this.assembly.code = this.assembly.code === undefined ? '' : this.assembly.code;
    if (this.assembly.code !== this.assemblyCodeLogic.value) {
      this.updateAssembly();
    }
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
    this._snackbarService.show('Assemblies', messageType, message, actionType);
  }

  createOrUpdateAssembly() {
    if (this.assembly.isNewAssembly && this.assemblyNameLogic.hasValue) {
      this.assembly.description = this.assemblyNameLogic.value;
      this.assembly.libraryId = this.library.id;
      if (!this.assembly.wbsItemsByCode) {
        this.assembly.wbsItemsByCode = {};
      }

      this.assembliesFacade.addAssembly(this.assembly.toDto());
    } else {
      this.updateAssembly();
    }
  }

  updateAssembly() {
    const patch = new JsonPatch();
    if (
      !this.assemblyNameLogic?.hasError &&
      this.assemblyNameLogic?.value &&
      this.assemblyNameLogic?.value !== this.assembly.description
    ) {
      this.assembly.description = this.assemblyNameLogic?.value.trim();
      patch.replace('/description', this.assembly.description);
    }

    if (!this.assemblyCodeLogic?.hasError && this.assemblyCodeLogic?.value !== this.assembly.code) {
      if (this.assemblyCodeLogic?.hasValue) {
        this.assembly.code = this.assemblyCodeLogic?.value.trim();
        patch.replace('/code', this.assembly.code);
      } else if (this.assembly && this.assembly.code && this.assemblyCodeLogic?.value !== this.assembly.code) {
        this.assembly.code = '';
        patch.replace('/code', '');
      }
    }

    if (this.memo !== this.assembly.note) {
      if (this.memo) {
        this.assembly.note = this.memo;
        this.memo = this.memo.trim();
        patch.replace('/note', this.memo);
      } else if (this.assembly.note) {
        this.assembly.note = '';
        patch.replace('/note', '');
      }
    }
    if (this.file && this.file.name && this.imageId) {
      patch.replace('/imageId', this.imageId);
      patch.replace('/imageName', this.file.name);
    } else if (this.fileRemoved) {
      patch.replace('/imageId', null);
      patch.replace('/imageName', null);
    }

    if (patch.items.length > 0) {
      this.assembliesFacade.updateAssembly(this.assembly.id, patch);
      this.assemblyChanged.emit(this.assembly.clone());
    }
  }

  checkBoxClicked(key: string) {
    if (this.checkedAssemblyItemsKeys && !this.isDisabledCheckbox) {
      const index = this.checkedAssemblyItemsKeys.indexOf(key);
      if (index < 0) {
        this.checkedAssemblyItemsKeys.push(key);
      } else {
        this.checkedAssemblyItemsKeys.splice(index, 1);
      }
      this.emitAssemblyToggle();
    }
  }

  // isChecked is bound directly in the template, so it must be a pure read.
  // The toggle state is rebuilt and emitted only when it actually changes
  // (initial load and checkBoxClicked) via emitAssemblyToggle.
  protected isChecked(key: string): boolean {
    return !!this.checkedAssemblyItemsKeys && this.checkedAssemblyItemsKeys.some((id) => id === key);
  }

  private emitAssemblyToggle() {
    this.assemblyCards.forEach((card) => {
      this.assemblyToggleItem[card.key] = this.checkedAssemblyItemsKeys.some((id) => id === card.key);
    });
    this.assemblyToggle.emit(this.assemblyToggleItem);
  }

  // File upload
  setFile(event: Event) {
    this.setImageFile(event);
    if (this.file) {
      if (this.file.name.length > AssemblyDto.constraints.fileName.maxLength) {
        this.file = null;
        this.myFileInput.nativeElement.value = '';
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.fileNameMax'),
          SnackbarEntryMessageType.Error,
          SnackbarEntryActionType.None
        );
      } else {
        // Load image as a base64 encoded URI
        this._reader.readAsDataURL(this.file);
        this.fileRemoved = false;
        const formData: FormData = new FormData();
        if (this.file) {
          formData.append('file', this.file, this.file.name);
        }
        formData.append('Id', this.assembly.id);
        this.itemsLoaded.emit({ showLoader: true, isImageUploaded: false });
        this.assembliesFacade.uploadImage(formData);
      }
    }
  }

  public fileBrowse(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (!this.file) {
      event.stopImmediatePropagation();
      fileInput.click();
    }
  }

  onAddImageDivClick(event: MouseEvent) {
    if (!this.file && !this.imgSrc) {
      this.fileBrowse(event);
    }
  }

  public fileRemove(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file || this.imgSrc) {
      event.stopImmediatePropagation();
      // Remove file from input and state
      if (fileInput) {
        fileInput.value = '';
      }
      this.imgSrc = '';
      this.file = null;
      this.fileRemoved = true;
      const formData: FormData = new FormData();
      formData.append('fileId', this.assembly.imageId);
      formData.append('Id', this.assembly.id);
      this.itemsLoaded.emit({ showLoader: true, isImageUploaded: false });

      //deletedImage$ subscription, calls only for the very first time but the state management worked correctly.
      //for now directly called the service, we can revisit it later.

      // this.itemsLoaded.emit({ showLoader: true, isImageUploaded: false });
      // this.assembliesFacade.deleteImage(formData);

      this.assemblyService.deleteImage(formData).subscribe(
        (result) => {
          //Remove the Id on removing the Image.
          if (result) {
            this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
            this.assembly.imageId = null;
            this.assembly.imageName = null;
          }
        },
        (error) => {
          // stop spinner on error
          this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
          if (error) {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.deletingImage'),
              SnackbarEntryMessageType.Error,
              SnackbarEntryActionType.None
            );
          }
        }
      );
    }
  }

  setImageFile(event: Event) {
    const files = (event.target as HTMLInputElement).files;
    if (!files || files.length < 1) {
      this.file = null;
      return;
    }

    const file = files[0];
    if (FileHelper.isImageFile(file?.name)) {
      this.file = file;
    }
  }

  private getSourceFromReader(): string {
    if (typeof this._reader.result === 'string') {
      return Object.throwIfUndefined<string>(this._reader.result);
    }

    return '';
  }

  get toolTipAssemblyCode() {
    return this.assemblyCodeLogic.hasValue ? this.assemblyCodeLogic.value : '';
  }

  get toolTipAssemblyName() {
    return this.assemblyNameLogic.hasValue ? this.assemblyNameLogic.value : '';
  }

  get toolTipNote() {
    return this.memo ? this.memo : '';
  }

  validateAssemblyNameBlur(): boolean {
    if (this.assemblyNameLogic.hasValue) {
      if (this.assemblyNameLogic.value.length > this.assemblyNameMax) {
        this.assemblyNameLogic.errorCode = 'fieldMustBeFewerChars';
        this.assemblyNameLogic.errorArgs = { maxLength: this.assemblyNameMax };
        this.assemblyNameError.emit(true);
        return false;
      }

      if (this.assemblyKeys && this.assemblyNameLogic.dirty) {
        const name = this.assemblyNameLogic.value.trim();
        const lower = FieldUtils.toLocaleLowerCase(name);
        let newName = true;
        if (
          this.assembly &&
          this.assembly.description &&
          FieldUtils.sameLocaleLowerCase(this.assembly.description.trim(), lower)
        ) {
          newName = false;
        }
        if (this.assemblyKeys.some((p) => FieldUtils.sameLocaleLowerCase(p.description.trim(), lower) && newName)) {
          this.assemblyNameLogic.errorCode = 'assemblyAlreadyExists';
          this.assemblyNameError.emit(true);
          return false;
        }
      }
    } else {
      this.assemblyNameLogic.errorCode = 'fieldIsRequired';
      this.assemblyNameError.emit(true);
      return false;
    }
    this.assemblyNameLogic.errorCode = '';
    this.assemblyNameError.emit(false);
    return true;
  }

  validateAssemblyNameKey(): boolean {
    if (this.assemblyNameLogic.hasValue) {
      if (this.assemblyNameLogic.value.length > this.assemblyNameMax) {
        this.assemblyNameLogic.errorCode = 'fieldMustBeFewerChars';
        this.assemblyNameLogic.errorArgs = { maxLength: this.assemblyNameMax };
        this.assemblyNameError.emit(true);
        return false;
      }
      this.assemblyNameLogic.errorCode = '';
      this.assemblyNameError.emit(false);
      return true;
    }
  }

  validateAssemblyCodeBlur(): boolean {
    if (this.assemblyCodeLogic.hasValue) {
      if (this.assemblyCodeLogic.value.length > this.assemblyCodeMax) {
        this.assemblyCodeLogic.errorCode = 'fieldMustBeFewerChars';
        this.assemblyCodeLogic.errorArgs = { maxLength: this.assemblyCodeMax };
        return false;
      }
      this.assemblyCodeLogic.errorCode = '';
      return true;
    }
  }

  validateAssemblyCodeKey(): boolean {
    if (this.assemblyCodeLogic.hasValue) {
      if (this.assemblyCodeLogic.value.length > this.assemblyCodeMax) {
        this.assemblyCodeLogic.errorCode = 'fieldMustBeFewerChars';
        this.assemblyCodeLogic.errorArgs = { maxLength: this.assemblyCodeMax };
        return false;
      }
      this.assemblyCodeLogic.errorCode = '';
      return true;
    }
  }

  get isDisabledCheckbox() {
    if (this.assemblyNameLogic.errorCode) {
      return true;
    } else {
      return false;
    }
  }
}
