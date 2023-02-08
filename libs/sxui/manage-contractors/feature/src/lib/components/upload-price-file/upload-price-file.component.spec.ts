import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { UploadPriceFileComponent } from './upload-price-file.component';

describe('UploadPriceFileComponent', () => {
  let component: UploadPriceFileComponent;
  let fixture: ComponentFixture<UploadPriceFileComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ UploadPriceFileComponent ],
      imports: []
    }).compileComponents();

    fixture = TestBed.createComponent(UploadPriceFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
