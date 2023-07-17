import { Component, OnInit } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

const DEFAULT_STYLE_ID = 'default';

@Component({
  selector: 'mep-add-company-styles',
  templateUrl: './add-company-styles.component.html',
  styleUrls: ['./add-company-styles.component.scss'],
})
export class AddCompanyStylesComponent implements OnInit {
  alive = true;
  styles: DataSource;
  companyStyles: Style[];
  jobStyles: Style[];
  estimateId: string;
  selectedIds: string[] = [];

  constructor(
    private stylesFacade: StylesFacade,
    public stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupStyleForm();
  }

  setupStyleForm() {
    this.stylesFacade.companyStyles$
      .pipe(takeWhile(() => this.alive))
      .subscribe((styles) => (this.companyStyles = styles));
    this.stylesFacade.jobStyles$.pipe(takeWhile(() => this.alive)).subscribe((styles) => (this.jobStyles = styles));
    this.stateService.estimateId$
      ?.pipe(takeWhile(() => this.alive))
      .subscribe((estimateId) => (this.estimateId = estimateId));

    this.setupStylesDataSource();
  }

  setupStylesDataSource() {
    this.styles = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.getStyles(),
      }),
    });
  }

  getStyles(): Style[] {
    return this.companyStyles
      .filter((s) => !this.jobStyles.map((s) => s.sourceId).includes(s.id))
      .filter((s) => s.id !== DEFAULT_STYLE_ID);
  }

  onAddCompanyStyles() {
    this.stylesFacade.addCompanyStylesToJob(this.selectedIds, this.estimateId);
  }

  disableAddStylesButton(): boolean {
    return this.selectedIds.length == 0;
  }

  onClose() {
    this.stylesFacade.toggleAddCompanyStylesDialog();
  }

  onContentReady(e: any) {
    e.component.option('selectAllText', this.translocoService.translate('stylesFeature.style.selectAll'));
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
