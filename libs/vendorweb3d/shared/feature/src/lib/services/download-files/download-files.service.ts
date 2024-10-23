import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DownloadFilesService {
  downloadFilesInit = new BehaviorSubject<boolean>(false);

  initDownloadFiles() {
    console.log('Init Download Files');
  }
}
