import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewChild,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@jsverse/transloco';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { filter, Subject, withLatestFrom } from 'rxjs';
import { CreateWbsTagComponent } from '../create-wbs-tag/create-wbs-tag.component';

@Component({
  selector: 'mep-wbs-tag-select',
  imports: [
    FormsModule,
    CommonModule,
    NgSelectModule,
    NgSelectComponent,
    DxTooltipModule,
    DxTemplateModule,
    TranslocoModule,
    CreateWbsTagComponent,
  ],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent {
  @ViewChild('ngSelect') ngSelect: NgSelectComponent;
  @ViewChild('txtSearch') txtSearch!: ElementRef;

  private wbsFacade = inject(WbsFacade);

  readonly MULTIPLE_VALUES = 'Multiple Values';
  readonly noWbsTagsFoundText = input<string>('');
  readonly wbsTree = input<Partial<WorkBreakdownTree>>({});
  readonly useSuggestedTags = input<boolean>(false);
  readonly isSimpleMode = input<boolean>(false); // used to determine whether is in edit mode from grid
  readonly columnWidth = input<number | undefined>();
  readonly selectedNodeId = model<string | undefined>();
  readonly onWbsTagSelectionChanged = output<WbsNodeExtended>();
  readonly onWbsTagSelectionCleared = output<void>();

  searchText: WritableSignal<string> = signal('');
  isCreateWbsPopupVisible = signal(false);
  readonly unsubscribe$ = new Subject<void>();

  constructor() {
    this.wbsFacade.createNodeSuccess$
      .pipe(
        withLatestFrom(this.wbsFacade.lastCreatedNode$),
        filter(([_, node]) => !!node && node.treeId === this.wbsTree().id),
        takeUntilDestroyed()
      )
      .subscribe(([_, node]) => {
        this.onTagChanged(node);
      });
  }

  private readonly wbsTags = computed<WbsNode[]>(() => {
    const tags = this.wbsFacade.wbsNodes().filter((tag) => tag.treeId === this.wbsTree().id);
    return this.trimValues(tags);
  });

  readonly selectedTag = computed<WbsNodeExtended>(() => {
    var tag = this.useSuggestedTags()
      ? this.wbsFacade.suggestedTags()?.find((tag) => tag.treeId === this.wbsTree().id)
      : this.wbsFacade.selectedTags()?.find((tag) => tag.treeId === this.wbsTree().id);

    // Use the inputted selected nodeId when specified (including nulls e.g. cleared tags)
    var selectedNodeId = this.selectedNodeId();
    if (selectedNodeId !== undefined) {
      tag = this.wbsTags().find((x) => x.id == selectedNodeId) as WbsNodeExtended;
      return tag;
    }

    return tag || ({ treeId: this.wbsTree().id, treeName: this.wbsTree().name } as WbsNodeExtended);
  });

  readonly isClearIconVisible = computed<boolean>(() => {
    return !!this.selectedTag()?.nodeName;
  });

  readonly filteredWbsTags = computed<WbsNode[]>(() => {
    const searchTerm = this.searchText()?.toLowerCase();
    return this.wbsTags().filter((tag) => tag.nodeName.toLowerCase().includes(searchTerm));
  });

  // Computed style to set CSS variables immediately when column width is available
  readonly dropdownCSSVariables = computed(() => {
    if (this.isSimpleMode() && this.columnWidth() !== undefined) {
      console.log('Applying dropdown width for column:', this.columnWidth());
      const width = `${this.columnWidth()}px`;
      return {
        '--dropdown-width': width,
        '--dropdown-min-width': width,
        '--dropdown-max-width': width
      };
    }
    return {};
  });

  onSearchTextChanged(searchText) {
    this.searchText.set(searchText);
  }

  onClearSearch() {
    this.searchText.set('');
  }

  onClose() {
    this.searchText.set('');
  }

  onTagChanged(selectedWbsTag: WbsNode) {
    let newSelection: WbsNodeExtended;
    if (!selectedWbsTag) {
      // Updating to pass null values for the node id to indicate that tag has been cleared.
      newSelection = {
        treeId: this.wbsTree().id,
        treeName: this.wbsTree().name,
        id: null,
        nodeName: null,
      } as WbsNodeExtended;
      // Once a selection is cleared, reset the selectedNodeId
      this.selectedNodeId.set(null);
    } else {
      if (selectedWbsTag.treeId === this.wbsTree().id) {
        newSelection = {
          ...selectedWbsTag,
          treeName: this.wbsTree().name,
        } as WbsNodeExtended;
      }

      // Update selectedNodeId only when it has been set i.e. it is being used to control the current selection
      if (this.selectedNodeId() !== undefined) {
        this.selectedNodeId.set(selectedWbsTag.id);
      }
    }

    let updatedTags = this.useSuggestedTags() ? this.wbsFacade.suggestedTags() : this.wbsFacade.selectedTags();

    if (!this.isSimpleMode()) {
      if (!updatedTags.find((tag) => tag.treeId === newSelection.treeId)) {
        updatedTags = [...updatedTags, newSelection];
      } else {
        updatedTags = updatedTags.map((tag) => (tag.treeId === newSelection.treeId ? newSelection : tag));
      }
    } else {
      updatedTags = [newSelection];
    }
    this.onWbsTagSelectionChanged.emit(newSelection);

    this.useSuggestedTags()
      ? this.wbsFacade.setSuggestedTags(updatedTags)
      : this.wbsFacade.setSelectedTags(updatedTags);
  }

  onCreateNewTagClick() {
    this.isCreateWbsPopupVisible.set(true);
    this.wbsFacade.categoryWbsTagId.set(this.wbsTree().id);
    this.ngSelect.close();
  }

  closeCreateNewTagPopUp() {
    this.isCreateWbsPopupVisible.set(false);
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }

  onOpenWbsSelect() {
    setTimeout(() => {
      if (this.txtSearch) {
        this.txtSearch.nativeElement.focus();
      }
    }, 100);
  }
}
