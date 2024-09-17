import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadListViewComponent } from './download-list-view.component';

describe('DownloadListViewComponent', () => {
  let component: DownloadListViewComponent;
  let fixture: ComponentFixture<DownloadListViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DownloadListViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadListViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
