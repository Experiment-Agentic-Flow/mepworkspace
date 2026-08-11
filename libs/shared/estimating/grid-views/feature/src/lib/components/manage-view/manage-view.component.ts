import { Component, inject, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { Observable } from 'rxjs';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { CreateViewComponent } from '../create-view/create-view.component';

@Component({
  selector: 'mep-manage-view',
  templateUrl: './manage-view.component.html',
  styleUrls: ['./manage-view.component.scss'],
  standalone: true,
  imports: [AsyncPipe, DxPopupModule, TranslocoModule, CreateViewComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ManageViewComponent implements OnInit {
  @Input() gridId?: string;
  @Input() gridState: any;
  @Input() inactiveColumnsInfo: string[];

  isPopupVisible$: Observable<boolean>;

  private readonly mepGridViewsFacade = inject(GridViewsFacade);

  ngOnInit(): void {
    this.isPopupVisible$ = this.mepGridViewsFacade.isPopupVisible$;
  }

  onSaveViewCanceled() {
    this.mepGridViewsFacade.showCreateViewDialog(false);
  }
}
