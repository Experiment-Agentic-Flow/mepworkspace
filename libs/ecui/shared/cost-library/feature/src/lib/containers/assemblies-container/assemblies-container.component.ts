import { Component, Input, OnInit, ViewChild, OnDestroy, Output, EventEmitter } from '@angular/core';
import {
  AssembliesFacade,
  Assembly,
  LibraryData as LibraryDataVM
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { DataType, FieldPath, FieldUtils, FormatParse } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import {
  KeyboardEventKey,
  MoreKeys,
  SortingColumnHeadersLogic,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  DropdownItem,
  SnackbarService,
  BsConfirmModalComponent,
  ConfirmModalData
} from '@hcworkspace/ecui/ui-common';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'twineworkspace-assemblies-container',
  templateUrl: './assemblies-container.component.html',
  styleUrls: ['./assemblies-container.component.scss']
})
export class AssembliesContainerComponent implements OnInit, OnDestroy {
  // Also used as snackbar id
  static readonly constRouter = 'Assembly';

  @ViewChild('assemblyDeleteConfirmModal') assemblyDeleteConfirmModal: BsConfirmModalComponent;
  @Input() costLibraryId: string;
  @Input() library: LibraryDataVM;

  isLoading = true;
  assemblies: AssemblyDto[] = [];
  columnHeadersLogic: SortingColumnHeadersLogic<AssemblyDto>;
  menuItems: DropdownItem[] = [];
  idRemoving: string;
  deleteAssemblyhasDetails: boolean;
  unsubscribe = new Subject<void>();
  assembly: AssemblyDto;

  @Output() edit = new EventEmitter<Assembly>();

  constructor(
    private assembliesFacade: AssembliesFacade,
    private readonly translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private router: Router,
  ) {
    this.columnHeadersLogic = new SortingColumnHeadersLogic<AssemblyDto>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<AssemblyDto>('description'), DataType.String);
  }

  ngOnInit() {
    this.assembliesFacade.loadAssembliesByLibraryId(this.costLibraryId);
    this.assembliesFacade.assembliesByLibraryId$.subscribe(allAssemblies => {
      if (allAssemblies) {
        this.init(allAssemblies);
        setTimeout(() => {
          this.isLoading = false;
        },1000);
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadAllAssemblies'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.loadAssembliesError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadAllAssemblies'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.deletedAssemblyId$.pipe(takeUntil(this.unsubscribe)).subscribe(deletedAssemblyId => {
      if (deletedAssemblyId) {
        const assembly = this.assemblies.firstOrDefault(assembly => assembly.id === this.idRemoving);
        if (assembly) this.assemblies.remove(assembly);

        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.deleteSuccess'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }
    });

    this.assembliesFacade.deleteAssemblyError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.deletingAssembly'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.createdAssembly$.pipe(takeUntil(this.unsubscribe)).subscribe(createdAssembly => {
      if (createdAssembly) {
        this.assembly = createdAssembly;
        this.assemblies.push(this.assembly);
        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.duplicateSuccess'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }
    });

    this.assembliesFacade.createAssemblyError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error && error["status"] !== 404) {
        console.log('Error duplicating assembly', error);
        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.duplicateFailure'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.menuItems.clear();
    let moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.menuItems.push(moreMenuItems);
    // Delete is the last
    moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.menuItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    this.assembliesFacade.clearDeletedAssembly();

    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  init(assembliesData: AssemblyDto[]) {
    this.assemblies = assembliesData;
    this.columnHeadersLogic.rows = this.assemblies;
  }

  resortedRows(fieldName: string) {
    this.assemblies = [...this.columnHeadersLogic.rows];
  }

  navigateToAssembly(id: string) {
    const assemblyDto = this.assemblies.find(assembly => assembly.id === id);
    const assembly = new Assembly();
    assembly.systemWbses = this.library.systemWbses ?? [];
    assembly.loadFromDto(assemblyDto);
    this.edit.emit(assembly);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  moreClicked(key: string, assemblyId: string) {
    if (key === MoreKeys.Delete) {
      this.idRemoving = assemblyId;
      this.checkForHasDetails();
      if (this.deleteAssemblyhasDetails) {
        this.showAssemblyDeleteConfirmModal();
      } else {
        this.assembliesFacade.deleteAssembly(assemblyId);
      }
    }

    if (key === MoreKeys.Duplicate) {
      const assembly = this.assemblies.firstOrDefault(a => a.id === assemblyId);
      const duplicateAssembly = AssemblyDto.clone(assembly);
      duplicateAssembly.description = this.getDuplicateAssemblyDescription(duplicateAssembly.description);
      this.assembly = new AssemblyDto();
      this.assembly = duplicateAssembly;

      this.assembliesFacade.addAssembly(duplicateAssembly);
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType : SnackbarEntryMessageType
  ) {
    this._snackbarService.show(AssembliesContainerComponent.constRouter, messageType, messageId, actionType);
  }

  // Assembly has members and/or variables
  checkForHasDetails() {
    const assembly = this.assemblies.firstOrDefault(assembly => assembly.id === this.idRemoving);
    if (assembly) {
      if (assembly.members.length > 0 || assembly.variables.length > 0) {
        this.deleteAssemblyhasDetails = true;
      } else {
        this.deleteAssemblyhasDetails = false;
      }
    }
  }

  assemblyDeleteConfirmOk() {
    const assembly = this.assemblies.firstOrDefault(assembly => assembly.id === this.idRemoving);
    if (assembly) this.assembliesFacade.deleteAssembly(assembly.id);
  }

  assemblyDeleteConfirmCancel() {
    this.idRemoving = undefined;
  }

  showAssemblyDeleteConfirmModal() {
    if (this.assemblyDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('costLibrary.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [this.translation.translate('costLibrary.modalPopup.deleteConfirmationDescription')];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        keywordToType: keywordToType
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.assemblyDeleteConfirmModal.init(data);
      this.assemblyDeleteConfirmModal.show();
    }
  }

  getDuplicateAssemblyDescription(duplicateAssemblyDescription: string): string {
    let description =
      duplicateAssemblyDescription.indexOf('Copy') === -1
        ? 'Copy of ' + duplicateAssemblyDescription
        : duplicateAssemblyDescription;
    if (description.indexOf('Copy') > -1) {
      let number = 1;
      let isAssemblyAlreadyAvailable = this.assemblies.findIndex(assembly => assembly.description === description);
      if (isAssemblyAlreadyAvailable > -1) {
        description = description.replace('Copy of', 'Copy ' + number.toString() + ' of');
        const descArray = description.split(' ');

        if (description.indexOf('Copy of') === -1) number = +descArray[1];
        while (number) {
          isAssemblyAlreadyAvailable = this.assemblies.findIndex(assembly => assembly.description === description);
          if (isAssemblyAlreadyAvailable > -1) {
            number++;
          } else {
            break;
          }
          descArray[1] = FormatParse.getFormattedNumberText(number, '');
          description = descArray.join(' ');
        }
      }
    }

    return description;
  }
}
