import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyTagsComponent } from './company-tags.component';

describe('CompanyTagsComponent', () => {
  let component: CompanyTagsComponent;
  let fixture: ComponentFixture<CompanyTagsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyTagsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyTagsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
