import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  DestroyRef,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { cloneDeep } from 'lodash';
import { TranslocoService, getBrowserCultureLang } from '@jsverse/transloco';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LaborPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { aptrinsicEvents } from '../../aptrinsic/aptrinsic-events';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-directlabor',
  templateUrl: './directlabor.component.html',
  styleUrls: ['./directlabor.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DirectlaborComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();

  private readonly destroy: DestroyRef = inject(DestroyRef);

  currentRateType: number;
  laborModel: LaborPayloadModel;
  typeOptions: any[] = [
    { name: this.translocoService.translate('closeout.laborTab.averageCrewRate'), value: 1 },
    { name: this.translocoService.translate('closeout.laborTab.calculatedCrewRate'), value: 0 },
  ];

  constructor(
    private closeoutFacade: CloseoutFacade,
    private aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.closeoutFacade.labor$.pipe(takeUntilDestroyed(this.destroy)).subscribe((data) => {
      this.laborModel = cloneDeep(data);
    });
  }

  getLanguage() {
    return getBrowserCultureLang();
  }

  switchLaborRate(e) {
    this.aptrinsicSwitchLabor(e);

    this.saveLabor.emit(this.laborModel);
  }

  onSaveLabor(e) {
    this.saveLabor.emit(e);
  }

  onGetValidValue(newValue): number {
    // handle bad input values https://jira.trimble.tools/browse/HON-3628
    let validValue = newValue;
    if (!newValue || typeof newValue !== 'number' || newValue < 0) {
      validValue = 0;
    }
    return validValue;
  }

  //  ** begin aptrinsic

  aptrinsicSwitchLabor(e) {
    let newType = 'Calculated';
    if (e.value === 1) {
      newType = 'Average';
    }

    let oldFilledIn = false;
    let newFilledIn = false;

    // if the new type is Calculated then the old type is average and vice-versa
    if (newType === 'Calculated') {
      oldFilledIn = this.isBlendedFilledIn();
      newFilledIn = this.isCalculatedFilledIn();
    } else {
      newFilledIn = this.isBlendedFilledIn();
      oldFilledIn = this.isCalculatedFilledIn();
    }

    this.aptrinsicService.aptrinsicTrack(aptrinsicEvents.CL_ChangeDirectLaborType, {
      [aptrinsicEvents.NewType]: newType,
      [aptrinsicEvents.WasOldFilledIn]: oldFilledIn,
      [aptrinsicEvents.IsNewFilledIn]: newFilledIn,
    });
  }

  isBlendedFilledIn(): boolean {
    if (
      this.laborModel.blended.burden === 0 &&
      this.laborModel.blended.cost === 0 &&
      this.laborModel.blended.fringe === 0
    ) {
      return false;
    } else {
      return true;
    }
  }

  isCalculatedFilledIn(): boolean {
    let filledIn = false;
    this.laborModel.crewItemList.forEach((x) => {
      if (x.burden !== 0 || x.cost !== 0 || x.fringe !== 0 || x.quantity !== 0) {
        filledIn = true;
      }
    });
    return filledIn;
  }
  //  ** end aptrinsic
}
