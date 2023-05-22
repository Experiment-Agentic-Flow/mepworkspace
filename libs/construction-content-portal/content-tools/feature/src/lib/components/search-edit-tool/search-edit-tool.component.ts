import { Component, OnInit } from '@angular/core';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { EditComponentSearchConfigFactory } from '../../search-config/edit-component-search-config.factory';

@Component({
  selector: 'mep-search-edit-tool',
  templateUrl: './search-edit-tool.component.html',
  styleUrls: ['./search-edit-tool.component.scss'],
})
export class SearchEditToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public dialogFns: DialogFnsType = { alert, custom };
  public contentSearchOptions = new ContentSearchOptions();

  constructor(
    private translocoService: TranslocoService,
    private searchConfigFactory: EditComponentSearchConfigFactory
  ) {}

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.searchResults.enableMultiSelect = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchConfigFactory.getSearchConfig().subscribe((searchConfig) => {
      this.contentSearchOptions.providers = [searchConfig];
    });
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.confirmation`),
        messageHtml: this.translocoService.translate(`contentTools.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.yes`),
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }
}
