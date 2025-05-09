import { Component, OnInit } from '@angular/core';
import { getLastLoadedAt } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadFile } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
  standalone: false,
})
export class UploadsComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  uploadsLoading$: Observable<boolean>;
  uploads: UploadFile[] = [
    {
      id: 1,
      fileName: 'test',
      uploadedAt: new Date(),
      status: 'Pending',
      downloadUrl: 'ebrtbrtbrtr r',
    },
    {
      id: 2,
      fileName: 'test2.csv',
      uploadedAt: new Date(),
      status: 'Processing',
      downloadUrl: 'ebrtbrtbrtrr',
    },
    {
      id: 3,
      fileName: 'test3.csv',
      uploadedAt: new Date(),
      status: 'Completed',
      downloadUrl: 'ebrtbrtbrtrr',
    },
    {
      id: 4,
      fileName: 'test4.csv',
      uploadedAt: new Date(),
      status: 'Failed',
      statusDetail: 'The file is corrupted',
      downloadUrl: 'ebrtbrtbrtrr',
    },
  ];
  lastLoadedAt = new Date(); //Temporary setting new Date(), will be removed after API integration

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.subscribeToLastLoaded();
  }

  private subscribeToLastLoaded(): void {
    this.store.select(getLastLoadedAt).subscribe((lastLoadedAt) => {
      if (lastLoadedAt) {
        this.lastLoadedAt = lastLoadedAt;
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
