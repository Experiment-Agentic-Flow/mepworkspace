import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss']
})
export class AssemblyContentSearchComponent implements OnInit {

  contentSearchOptions = new ContentSearchOptions();

  constructor(private stateService: StateService, private translocoService: TranslocoService) { }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
    this.translocoService.translate('assemblies.tests');
    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    
  }

}
