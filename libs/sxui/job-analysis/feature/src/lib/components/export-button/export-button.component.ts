import { Component, OnInit } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ExportItem } from '@hcworkspace/sxui/job-analysis/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-job-analysis-export-button',
  templateUrl: './export-button.component.html',
  styleUrls: ['./export-button.component.scss'],
  standalone: false,
})
export class ExportButtonComponent implements OnInit {
  private readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';
  exportItems: ExportItem[] = [];

  constructor(
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.assignExportItems();
  }

  private assignExportItems() {
    this.exportItems = [
      {
        id: 1,
        name: this.getTranslatedValue(this.translationBaseSelector + '.allItems'),
        icon: '/assets/images/all-items.svg',
      },
      {
        id: 2,
        name: `${this.getTranslatedValue(this.translationBaseSelector + '.itemsWithNoMatch')} (4506)`,
        icon: '/assets/images/no-match.svg',
      },
      {
        id: 3,
        name: `${this.getTranslatedValue(this.translationBaseSelector + '.itemsWithNoPrice')} (4152)`,
        icon: '/assets/images/no-pricing.svg',
      },
      {
        id: 4,
        name: this.getTranslatedValue(this.translationBaseSelector + '.crossRefTemplate'),
        icon: '/assets/images/cross-reference.svg',
      },
    ];
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onItemClick(event) {
    let message: string;
    if (event.itemData.id === 4) {
      message = this.getTranslatedValue(this.translationBaseSelector + '.templateDownloaded');
    } else {
      message = this.getTranslatedValue(this.translationBaseSelector + '.itemsDownloaded');
    }
    this.toastService.success(message, 'jobAnalysisExportToastSuccess');
  }
}
