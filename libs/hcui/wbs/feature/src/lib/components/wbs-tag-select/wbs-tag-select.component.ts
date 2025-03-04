import { Component, computed, ElementRef, inject, input, signal, ViewChild, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';
import { filter, Subject, withLatestFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CreateWbsTagComponent } from '../create-wbs-tag/create-wbs-tag.component';

@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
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

  public readonly MULTIPLE_VALUES = 'Multiple Values';
  private wbsFacade = inject(WbsFacade);
  readonly noWbsTagsFoundText = input<string>('');
  readonly wbsTreeId = input<string>('');

  searchText: WritableSignal<string> = signal('');
  isCreateWbsPopupVisible = signal(false);
  readonly unsubscribe$ = new Subject<void>();

  constructor() {
    this.wbsFacade.createNodeSuccess$
      .pipe(
        withLatestFrom(this.wbsFacade.lastCreatedNode$),
        filter(([_, node]) => !!node && node.treeId === this.wbsTreeId()),
        takeUntilDestroyed()
      )
      .subscribe(([_, node]) => {
        this.onTagChanged(node);
      });
  }

  private readonly wbsTags = computed<WbsNode[]>(() => {
    const tags = this.wbsFacade.wbsNodes().filter((tag) => tag.treeId === this.wbsTreeId());
    return this.trimValues(tags);
  });

  selectedTag = computed<WbsNodeExtended>(() => {
    return this.wbsFacade.selectedTagsForMultipleDuplicate()?.find((tag) => tag.treeId === this.wbsTreeId());
  });

  readonly isClearIconVisible = computed<boolean>(() => {
    return !!this.selectedTag()?.nodeName;
  });

  filteredWbsTags = computed<WbsNode[]>(() => {
    const searchTerm = this.searchText()?.toLowerCase();
    return this.wbsTags().filter((tag) => tag.nodeName.toLowerCase().includes(searchTerm));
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
      newSelection = { treeId: this.selectedTag().treeId, treeName: this.selectedTag().treeName } as WbsNodeExtended;
    } else {
      if (selectedWbsTag.treeId === this.selectedTag().treeId) {
        newSelection = {
          ...selectedWbsTag,
          treeName: this.selectedTag().treeName,
        } as WbsNodeExtended;
      }
    }
    const updatedTags = this.wbsFacade
      .selectedTagsForMultipleDuplicate()
      .map((tag) => (tag.treeId === newSelection.treeId ? newSelection : tag));
    this.wbsFacade.setSelectedTagsForMultipleDuplicate(updatedTags);
  }

  onCreateNewTagClick() {
    this.isCreateWbsPopupVisible.set(true);
    this.wbsFacade.categoryWbsTagId.set(this.selectedTag().treeId);
    this.ngSelect.close();
  }

  closeCreateNewTagPopUp($event: boolean) {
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
