import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SizeTagComponent } from './size-tag.component';

describe('SizeTagComponent', () => {
  let component: SizeTagComponent;
  let fixture: ComponentFixture<SizeTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SizeTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SizeTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
