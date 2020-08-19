import { Component, OnInit } from '@angular/core';
import { ContentProviderFactory } from '@hcworkspace/takeoff';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss']
})
export class EstimateTakeoffComponent implements OnInit {
  constructor(
    private contentSearchService: ContentSearchService,
    private contentProviderFactory: ContentProviderFactory
  ) {}

  ngOnInit() {
    this.contentProviderFactory.getContentProvider().subscribe(provider => {
      this.contentSearchService.addContentProvider(provider);
    });
  }
}
