import { SlicePipe } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  QueryList,
  ViewChildren,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SettingsFacade } from '@hcworkspace/fabui/shared/settings/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

interface ShopStructureWorkshopItem {
  index: number;
  workshopId?: string;
  name: string;
  draftName: string;
  isEditing: boolean;
  isNew: boolean;
}

@Component({
  selector: 'fabui-shop-structure',
  standalone: true,
  imports: [TranslocoModule, SlicePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './shop-structure.component.html',
  styleUrl: './shop-structure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopStructureComponent implements OnInit {
  @ViewChildren('workshopEditorInput') private readonly editorInputs?: QueryList<ElementRef<HTMLInputElement>>;

  readonly maxNameLength = 50;

  private readonly settingsFacade = inject(SettingsFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly workshops = signal<ShopStructureWorkshopItem[]>([]);
  private readonly nextWorkshopId = signal(0);
  private readonly pendingWorkshopIndex = signal<number | null>(null);
  readonly conflictWorkshopIndex = signal<number | null>(null);

  public readonly working = signal(false);

  constructor() {
    this.settingsFacade.workshops$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((workshops) => {
      const mappedWorkshops = workshops.map((workshop, itemIndex) => ({
        index: itemIndex + 1,
        workshopId: workshop.id,
        name: workshop.name,
        draftName: workshop.name,
        isEditing: false,
        isNew: false,
      }));

      this.workshops.set(mappedWorkshops);
      this.nextWorkshopId.set(Math.max(0, ...mappedWorkshops.map((w) => w.index)) + 1);
      this.working.set(false);
      this.pendingWorkshopIndex.set(null);
      this.conflictWorkshopIndex.set(null);
    });

    this.settingsFacade.createWorkshopSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('settings.shopStructure.toast.created'),
        'toastSuccess-workshopCreated'
      );
    });

    this.settingsFacade.createWorkshopFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(({ isConflict }) => {
      this.handleWorkshopMutationFailure(isConflict);
      if (!isConflict) {
        this.toastService.error(
          this.translocoService.translate('settings.shopStructure.toast.createFailed'),
          'toastError-workshopCreateFailed'
        );
      }
    });

    this.settingsFacade.patchWorkshopNameSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('settings.shopStructure.toast.updated'),
        'toastSuccess-workshopUpdated'
      );
    });

    this.settingsFacade.patchWorkshopNameFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ isConflict }) => {
        this.handleWorkshopMutationFailure(isConflict);
        if (!isConflict) {
          this.toastService.error(
            this.translocoService.translate('settings.shopStructure.toast.updateFailed'),
            'toastError-workshopUpdateFailed'
          );
        }
      });

    this.settingsFacade.deleteWorkshopSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('settings.shopStructure.toast.deleted'),
        'toastSuccess-workshopDeleted'
      );
    });

    this.settingsFacade.deleteWorkshopFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate('settings.shopStructure.toast.deleteFailed'),
        'toastError-workshopDeleteFailed'
      );
    });
  }

  ngOnInit(): void {
    this.working.set(true);
    this.settingsFacade.getWorkshops('settings.workshop-list');
  }

  addWorkshop(): void {
    const index = this.nextWorkshopId();

    this.workshops.update((items) => [
      ...items,
      { index, name: '', workshopId: undefined, draftName: '', isEditing: true, isNew: true },
    ]);
    this.nextWorkshopId.set(index + 1);
    this.conflictWorkshopIndex.set(null);
    this.focusEditorForWorkshop(index);
  }

  editWorkshop(index: number): void {
    this.workshops.update((items) =>
      items.map((item) => {
        if (item.index !== index) {
          return item;
        }

        return { ...item, isEditing: true, draftName: item.name };
      })
    );

    this.conflictWorkshopIndex.set(null);
    this.focusEditorForWorkshop(index);
  }

  updateDraftName(index: number, value: string): void {
    const truncated = value.slice(0, this.maxNameLength);

    this.workshops.update((items) =>
      items.map((item) => {
        if (item.index !== index) {
          return item;
        }

        return { ...item, draftName: truncated };
      })
    );

    if (this.conflictWorkshopIndex() === index) {
      this.conflictWorkshopIndex.set(null);
    }
  }

  confirmWorkshop(index: number): void {
    const workshop = this.workshops().find((item) => item.index === index);
    if (!workshop) {
      return;
    }

    const nextName = workshop.draftName.trim();
    if (nextName.length === 0) {
      return;
    }

    if (workshop.isNew) {
      this.working.set(true);
      this.pendingWorkshopIndex.set(index);
      this.conflictWorkshopIndex.set(null);
      this.settingsFacade.createWorkshop({ name: nextName }, 'settings.workshop-create');
      return;
    }

    if (!workshop.isEditing || !workshop.workshopId) {
      return;
    }

    this.working.set(true);
    this.pendingWorkshopIndex.set(index);
    this.conflictWorkshopIndex.set(null);
    this.settingsFacade.patchWorkshopName(workshop.workshopId, nextName, 'settings.workshop-patch');
  }

  cancelWorkshopEdit(index: number): void {
    this.workshops.update((items) =>
      items.flatMap((item) => {
        if (item.index !== index) {
          return [item];
        }

        if (item.isNew) {
          return [];
        }

        return [{ ...item, draftName: item.name, isEditing: false }];
      })
    );

    if (this.conflictWorkshopIndex() === index) {
      this.conflictWorkshopIndex.set(null);
    }

    if (this.pendingWorkshopIndex() === index) {
      this.pendingWorkshopIndex.set(null);
    }
  }

  isDraftValid(item: ShopStructureWorkshopItem): boolean {
    return item.draftName.trim().length > 0;
  }

  deleteWorkshop(index: number): void {
    const workshop = this.workshops().find((item) => item.index === index);
    if (!workshop) {
      return;
    }

    const deleteMessage = this.translocoService.translate('settings.shopStructure.dialog.deleteMessage', {
      name: workshop.name,
    });

    if (confirm(deleteMessage) && workshop.workshopId) {
      this.working.set(true);
      this.settingsFacade.deleteWorkshop(workshop.workshopId, 'settings.workshop-delete');
    }
  }

  hasConflictError(index: number): boolean {
    return this.conflictWorkshopIndex() === index;
  }

  private handleWorkshopMutationFailure(isConflict: boolean): void {
    this.working.set(false);

    const pendingIndex = this.pendingWorkshopIndex();
    if (!isConflict || pendingIndex === null) {
      this.pendingWorkshopIndex.set(null);
      return;
    }

    this.conflictWorkshopIndex.set(pendingIndex);
    this.pendingWorkshopIndex.set(null);
    this.focusEditorForWorkshop(pendingIndex);
  }

  private focusEditorForWorkshop(index: number): void {
    setTimeout(() => {
      const input = this.editorInputs
        ?.toArray()
        .find((editorRef) => Number(editorRef.nativeElement.dataset['index']) === index)?.nativeElement;

      if (!input) {
        return;
      }

      input.focus();
      input.select();
    });
  }
}
