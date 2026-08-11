import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

const DEFAULT_STYLE_ID = 'default';

@Component({
  selector: 'mep-add-company-styles',
  templateUrl: './add-company-styles.component.html',
  styleUrls: ['./add-company-styles.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddCompanyStylesComponent implements OnInit {
  styles: DataSource;
  selectedIds: string[] = [];
  private alive = true;
  private companyStyles: Style[];
  private jobStyles: Style[];
  private estimateId: string;

  constructor(
    private stylesFacade: StylesFacade,
    public stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.stylesFacade.companyStyles$
      .pipe(takeWhile(() => this.alive))
      .subscribe((styles) => (this.companyStyles = styles));
    this.stylesFacade.jobStyles$.pipe(takeWhile(() => this.alive)).subscribe((styles) => (this.jobStyles = styles));
    this.stateService.selectedEstimate$
      ?.pipe(takeWhile(() => this.alive))
      .subscribe((selectedEstimate) => (this.estimateId = selectedEstimate?.id));

    this.setupStylesDataSource();
  }

  private setupStylesDataSource() {
    this.styles = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.getStyles(),
      }),
    });
  }

  private getStyles(): Style[] {
    return this.companyStyles.filter(
      (style) => !this.jobStyles.map((style) => style.sourceId).includes(style.id) && style.id !== DEFAULT_STYLE_ID
    );
  }

  onAddCompanyStyles() {
    this.stylesFacade.addCompanyStylesToJob(this.selectedIds, this.estimateId);
  }

  isAddStylesButtonDisabled(): boolean {
    return this.selectedIds.length === 0;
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
