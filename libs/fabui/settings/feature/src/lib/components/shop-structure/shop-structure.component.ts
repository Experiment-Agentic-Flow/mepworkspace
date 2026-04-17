import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  QueryList,
  ViewChildren,
  signal,
} from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

interface ShopStructureWorkshopItem {
  id: number;
  name: string;
  draftName: string;
  isEditing: boolean;
  isNew: boolean;
}

@Component({
  selector: 'fabui-shop-structure',
  standalone: true,
  imports: [TranslocoModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './shop-structure.component.html',
  styleUrl: './shop-structure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopStructureComponent {
  @ViewChildren('workshopEditorInput') private readonly editorInputs?: QueryList<ElementRef<HTMLInputElement>>;

  readonly maxNameLength = 50;

  readonly workshops = signal<ShopStructureWorkshopItem[]>([
    { id: 1, name: 'Fabrication Bay A', draftName: 'Fabrication Bay A', isEditing: false, isNew: false },
    { id: 2, name: 'Fabrication Bay B', draftName: 'Fabrication Bay B', isEditing: false, isNew: false },
    { id: 3, name: 'Assembly Floor', draftName: 'Assembly Floor', isEditing: false, isNew: false },
  ]);

  private readonly nextWorkshopId = signal(4);

  addWorkshop(): void {
    const id = this.nextWorkshopId();

    this.workshops.update((items) => [...items, { id, name: '', draftName: '', isEditing: true, isNew: true }]);
    this.nextWorkshopId.set(id + 1);
    this.focusEditorForWorkshop(id);
  }

  editWorkshop(id: number): void {
    this.workshops.update((items) =>
      items.map((item) => {
        if (item.id !== id) {
          return item;
        }

        return { ...item, isEditing: true, draftName: item.name };
      })
    );

    this.focusEditorForWorkshop(id);
  }

  updateDraftName(id: number, value: string): void {
    const truncated = value.slice(0, this.maxNameLength);

    this.workshops.update((items) =>
      items.map((item) => {
        if (item.id !== id) {
          return item;
        }

        return { ...item, draftName: truncated };
      })
    );
  }

  confirmWorkshop(id: number): void {
    this.workshops.update((items) =>
      items.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const nextName = item.draftName.trim();
        return { ...item, name: nextName, draftName: nextName, isEditing: false, isNew: false };
      })
    );
  }

  cancelWorkshopEdit(id: number): void {
    this.workshops.update((items) =>
      items.flatMap((item) => {
        if (item.id !== id) {
          return [item];
        }

        if (item.isNew) {
          return [];
        }

        return [{ ...item, draftName: item.name, isEditing: false }];
      })
    );
  }

  isDraftValid(item: ShopStructureWorkshopItem): boolean {
    return item.draftName.trim().length > 0;
  }

  deleteWorkshop(id: number): void {
    this.workshops.update((items) => items.filter((item) => item.id !== id));
  }

  private focusEditorForWorkshop(id: number): void {
    setTimeout(() => {
      const input = this.editorInputs
        ?.toArray()
        .find((editorRef) => Number(editorRef.nativeElement.dataset['workshopId']) === id)?.nativeElement;

      if (!input) {
        return;
      }

      input.focus();
      input.select();
    });
  }
}
