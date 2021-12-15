import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  projectId = null;

  constructor(private route: ActivatedRoute) {
    this.route.paramMap.subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });
  }

  ngOnInit() {}
}
