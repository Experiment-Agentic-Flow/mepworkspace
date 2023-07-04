import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { EditComponentSearchConfigFactory } from '../../search-config/edit-component-search-config.factory';
import { Subject } from 'rxjs';
import { ContentToolsFacade } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';

@Component({
  selector: 'mep-search-edit-tool',
  templateUrl: './search-edit-tool.component.html',
  styleUrls: ['./search-edit-tool.component.scss'],
})
export class SearchEditToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public contentSearchOptions = new ContentSearchOptions();
  currentRowData: any = {};
  public displayEdit: boolean;
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private searchConfigFactory: EditComponentSearchConfigFactory,
    private contentToolsFacade: ContentToolsFacade
  ) {}

  ngOnInit(): void {
    this.loaddefaultFacade();
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.searchResults.enableMultiSelect = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchConfigFactory.getSearchConfig().subscribe((searchConfig) => {
      this.contentSearchOptions.providers = [searchConfig];
    });
    this.contentToolsFacade.isRowClicked$.subscribe((res) => {
      this.displayEdit = res.flag;
    });
  }

  public loaddefaultFacade() {
    let editComponentDetails: EditComponentDetailsModel = {
      flag: false,
      productName: null,
    };
    this.contentToolsFacade.rowClicked(editComponentDetails);
  }

  public getDisplayClass() {
    return !this.displayEdit ? 'dispaly-block' : 'dispaly-none';
  }
  public getDisplayEditClass() {
    return this.displayEdit ? 'dispaly-block' : 'dispaly-none';
  }
}
