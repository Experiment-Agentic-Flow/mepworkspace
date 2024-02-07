import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';

describe('CompanyWbsComponent', () => {
  let component: CompanyWbsComponent;
  let fixture: ComponentFixture<CompanyWbsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyWbsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
