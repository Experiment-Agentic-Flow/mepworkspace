import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { MatChipsModule } from '@angular/material/chips';
@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DistributionboardDiversityComponent {

  diversity$: Observable<Diversity | undefined>;
  diversityOptions$: Observable<DiversityOptions | undefined>;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.diversity$ = distributionBoardFacade.diversity$;
    this.diversityOptions$ = distributionBoardFacade.diversityOptions$;
  }

  updateDiversityMode(diversityMode: DiversityMode, diversity: Diversity): void {
    diversity.diversityMode = diversityMode;
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }
}
