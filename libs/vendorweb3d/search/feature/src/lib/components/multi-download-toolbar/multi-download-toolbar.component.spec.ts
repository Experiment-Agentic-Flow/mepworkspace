import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiDownloadToolbarComponent } from './multi-download-toolbar.component';

describe('MultiDownloadToolbarComponent', () => {
  let component: MultiDownloadToolbarComponent;
  let fixture: ComponentFixture<MultiDownloadToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiDownloadToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MultiDownloadToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
