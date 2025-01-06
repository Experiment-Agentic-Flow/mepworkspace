import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DownloadToolbarComponent } from './download-toolbar.component';

describe('DownloadToolbarComponent', () => {
  let component: DownloadToolbarComponent;
  let fixture: ComponentFixture<DownloadToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DownloadToolbarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DownloadToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
