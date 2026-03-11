import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkPackagesComponent } from './work-packages.component';

@Component({
  selector: 'fabui-work-packages-page',
  standalone: true,
  imports: [CommonModule, WorkPackagesComponent],
  templateUrl: './work-packages-page.component.html',
  styleUrls: ['./work-packages-page.component.scss']
})
export class WorkPackagesPageComponent {}
