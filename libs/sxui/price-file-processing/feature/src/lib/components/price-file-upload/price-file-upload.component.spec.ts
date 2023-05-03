import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { PriceFileUploadComponent } from './price-file-upload.component';

describe('PriceFileUploadComponent', () => {
  let component: PriceFileUploadComponent;
  let fixture: ComponentFixture<PriceFileUploadComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PriceFileUploadComponent ],
      imports: []
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
