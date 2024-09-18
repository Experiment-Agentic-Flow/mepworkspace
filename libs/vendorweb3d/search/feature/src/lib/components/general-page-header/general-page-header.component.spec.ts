import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralPageHeaderComponent } from './general-page-header.component';

describe('GeneralPageHeaderComponent', () => {
  let component: GeneralPageHeaderComponent;
  let fixture: ComponentFixture<GeneralPageHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [GeneralPageHeaderComponent],
      providers: [],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralPageHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
