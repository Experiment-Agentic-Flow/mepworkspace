import { Component } from '@angular/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
  standalone: false
})
export class UploadsComponent {
  uploadsLoading$: Observable<boolean>;
  uploads = [];
  constructor() {}
}