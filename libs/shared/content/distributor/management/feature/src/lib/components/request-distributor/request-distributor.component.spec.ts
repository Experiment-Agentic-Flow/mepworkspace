import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestDistributorComponent } from './request-distributor.component';

describe('RequestDistributorComponent', () => {
  let component: RequestDistributorComponent;
  let fixture: ComponentFixture<RequestDistributorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestDistributorComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestDistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
