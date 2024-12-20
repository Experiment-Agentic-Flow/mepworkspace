import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectDto, ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  BsConfirmModalComponent,
  DropdownItem,
  SnackbarService,
  MoreKeys,
  ConfirmModalData,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  KeyboardEventKey,
  SortingColumnHeadersLogic,
} from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged, FieldPath, DataType, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-projects',
  templateUrl: './projects.component.html',
  styleUrls: [
    './projects.component.scss',
    '../../../../../../estimates/feature/src/lib/containers/estimates/estimates.component.css',
  ],
})
export class ProjectsComponent implements OnInit, OnDestroy {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;
  showTitleInTitleBar = true;
  projects: ProjectDto[] = [];
  // sortColumn: string = nameof<ProjectDto>('lastModified');
  // sortAscending = false;
  // arrowIcon: string;
  selectedProjectId: string;
  projectDetails: any;
  moreButtonFocused = false;
  busy = false;
  menuItems: DropdownItem[] = [];
  columnHeadersLogic: SortingColumnHeadersLogic<ProjectDto>;

  private ngUnSubscribe = new Subject<void>();
  private userId: string;
  // Delete Project Stuffs
  private confirmWhat: MoreKeys;
  private removingProject: ProjectDto;
  private timer: any;
  private translationLanguageChanged: TranslationLanguageChanged;
  isNotFound: boolean = false;
  notFound: string;
  isAccessDenied: boolean = false;
  viewList = true;
  projectIndex: number;

  constructor(
    authFacade: MepAuthenticateFacade,
    private readonly router: Router,
    private readonly snackbarService: SnackbarService,
    private readonly translation: TranslocoService,
    private readonly titleBarService: TitleBarService,    
    private readonly projectService: ProjectService,
    private readonly projectEstimateService: ProjectEstimateService,
    private readonly route: ActivatedRoute,
    public readonly sanitizer: DomSanitizer
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.columnHeadersLogic = new SortingColumnHeadersLogic<ProjectDto>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<ProjectDto>('lastModified'), DataType.String, true);
    this.notFound = this.translation.translate('costLibrary.costLibraryNotFound');

    authFacade.sessionToken$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      this.userId = data.uuid;
    });

    this.languageChanged();
  }

  ngOnInit() {
    this.isNotFound = this.route.snapshot.queryParamMap.get('isNotFound') === 'true' ? true : false;
    this.isAccessDenied = this.route.snapshot.queryParamMap.get('isAccessDenied') === 'true' ? true : false;

    this.busy = true;
    this.projectService.getConfigAndProjects().subscribe(
      (pair) => {
        this.busy = false;
        this.init(pair.item2);

        if (pair.item2.length > 0) {
          // Preload 1st project to speed up loading any
          this.projectService.getById(pair.item2[0].id);
        }
      },
      (error) => console.log('Error getting TC config', error)
    );
  }

  setupTitleBarItem() {
    const title = this.translation.translate("projects.title");
    this.titleBarService.titleBarMode = TitleBarMode.Name;
    this.titleBarService.setTitleBarItem({name: title, id: ""});
  }

  private languageChanged() {
    this.menuItems = [];
    this.menuItems.push(new DropdownItem(this.translation.translate('delete')));
    this.setupTitleBarItem();
  }

  private init(projects: ProjectDto[]) {
    this.projects = projects;
    this.projects.forEach((pr) => this.getThumbnailUrl(pr));
    // Projects created from Sept. 9 have valid lastModified (renaming old ones updates the field)
    // this.arrowIcon = this.fmtSortIcon();
    this.columnHeadersLogic.rows = this.projects;
    this.columnHeadersLogic.sortRows();
  }

  private getThumbnailUrl(project: ProjectDto) {
    this.projectService.getThumbnail(project.id).subscribe((blob) => {
      if (blob) {
        // blob: {size: 8720, type: 'image/png'}
        // ou: blob:http://localhost:4200/357527d8-2aa8-4acb-953e-f0f2fdebb489
        // su: SafeUrlImp { changingThisBreaksApplicationSecurity: $ou}
        var ou = URL.createObjectURL(blob);
        var su = this.sanitizer.bypassSecurityTrustUrl(ou);
        project.thumbnailUrl = su;
      }
    });
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.snackbarService.clearEntry();
    this.titleBarService.clear();    
  }

  navToCreate() {
    this.router.navigate(['/projects/create']);
  }
  navToAdmin() {
    this.router.navigate(['/projects/admin']);
  }

  // private fmtSortIcon(): string {
  //   return 'ticons-' + (this.sortAscending ? 'arrow_upward' : 'arrow_downward');
  // }

  // onKeyUpColumnHeader(event: KeyboardEvent, columnName: string) {
  //   if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
  //     this.sort(columnName);
  //   }
  // }

  // sort(columnName: string) {
  //   this.sortColumn = columnName;
  //   this.sortAscending = !this.sortAscending;
  //   this.arrowIcon = this.fmtSortIcon();
  //   this.sortByColumn();
  // }

  // showSortIcon(columnName: string): boolean {
  //   return this.projects.any(pr => !pr.isDeleted) && this.sortColumn === columnName;
  // }

  // sortByColumn() {
  //   let projects = [];
  //   switch (this.sortColumn) {
  //     case nameof<ProjectDto>('name'):
  //       if (this.sortAscending) {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.name == null || b.name == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(a.name, b.name);
  //         });
  //       } else {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.name == null || b.name == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(b.name, a.name);
  //         });
  //       }
  //       break;
  //     case nameof<ProjectDto>('location'):
  //       if (this.sortAscending) {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.location == null || b.location == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(a.location, b.location);
  //         });
  //       } else {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.location == null || b.location == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(b.location, a.location);
  //         });
  //       }

  //       break;
  //     case nameof<ProjectDto>('owner'):
  //       if (this.sortAscending) {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.owner == null || b.owner == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(a.owner, b.owner);
  //         });
  //       } else {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.owner == null || b.owner == null) {
  //             return -1;
  //           }
  //           return FieldUtils.compareStrings(b.owner, a.owner);
  //         });
  //       }

  //       break;

  //     case nameof<ProjectDto>('created'):
  //       if (this.sortAscending) {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.startDate == null || b.startDate == null) {
  //             return -1;
  //           }
  //           return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  //         });
  //       } else {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.startDate == null || b.startDate == null) {
  //             return -1;
  //           }
  //           return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  //         });
  //       }
  //       break;
  //     case nameof<ProjectDto>('lastModified'):
  //       if (this.sortAscending) {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.lastModified == null || b.lastModified == null) {
  //             return -1;
  //           }
  //           return new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime();
  //         });
  //       } else {
  //         projects = this.projects.sort((a, b) => {
  //           if (a.lastModified == null || b.lastModified == null) {
  //             return -1;
  //           }
  //           return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
  //         });
  //       }
  //       break;
  //   }

  //   this.projects = [...projects];
  // }

  navigateToProject(id: string) {
    this.router.navigate([`/projects/${id}`]);
  }

  onKeyUpProject(event: KeyboardEvent, id: string) {
    if ((event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) && !this.moreButtonFocused) {
      this.navigateToProject(id);
    }
  }

  moreClicked(id: string) {
    this.removingProject = this.projects.mustFind((pr) => pr.id === id);
    this.showRemovePopup();
  }

  private showRemovePopup() {
    this.confirmWhat = MoreKeys.Delete;

    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '520px';

    data.title = this.translation.translate('projects.deleteProject.title');
    data.paragraphs = [
      this.translation.translate('projects.deleteProject.para1', {
        projectName: this.removingProject.name,
      }),
    ];

    const keywordToType = this.translation.translate("projects.deleteProject.keywordToType");
    data.inputLabel = this.translation.translate("projects.deleteProject.label", { keywordToType: keywordToType });
    data.okText = this.translation.translate('delete');
    data.confirmText = keywordToType;

    data.cancelText = this.translation.translate('cancel');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  confirmOk() {
    switch (this.confirmWhat) {
      case MoreKeys.Delete:
        this.busy = true;
        this.removingProject.isDeleted = true;
        this.projectIndex = this.projects.indexOf(this.removingProject);
        this.projects.remove(this.removingProject);

        this.showSnackbar(this.translation.translate('projects.deleteProject.success'), SnackbarEntryActionType.Undo, {
          action: MoreKeys.Delete,
          item: this.removingProject,
        });

        const backup = this.removingProject;
        this.timer = setTimeout(async () => {
          if (backup) {
            await this.projectEstimateService.deleteEstimatesForProject(backup.id);
            this.doDeleteProject(backup.id);
          }
        }, SnackbarService.intervalMs);
        break;
    }
  }

  confirmCancel() {
    this.busy = false;
    this.confirmWhat = undefined;
    this.removingProject = undefined;
  }

  private showSnackbar(message: string, actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show(
      'twineworkspace-projects',
      SnackbarEntryMessageType.Success,
      message,
      actionType,
      (data) => this.onSnackbarUndo(data),
      data
    );
  }

  private doDeleteProject(id: string) {
    if (id) {
      //const d1 = new Date(Date.now());

      this.projectService.delete(id).subscribe(
        () => {
          //const d2 = new Date(Date.now());
          //console.log(`Deleted project ${id}, time used: ${d2.getTime() - d1.getTime()} ms`);
          this.confirmCancel();
        }
        // TODO: Error handling
        /*,error => {
          console.log(`Error deleting project: pid=${id}`, error);
          this.confirmCancel();
        }*/
      );
    }
  }

  resortedRows() {
    // force angular creating a new array
    this.projects = [...this.columnHeadersLogic.rows];
  }

  onSnackbarUndo(data: any) {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    data.item.isDeleted = false;
    this.projects.push(data.item);
    if (this.projectIndex !== undefined) {
      this.projects.pop();
      this.projects.splice(this.projectIndex, 0, data.item);
    }
    this.confirmCancel();
  }
  closeAlert() {
    this.isNotFound = false;
    this.isAccessDenied = false;
    return this.router.navigate(['/projects']);
  }
}
