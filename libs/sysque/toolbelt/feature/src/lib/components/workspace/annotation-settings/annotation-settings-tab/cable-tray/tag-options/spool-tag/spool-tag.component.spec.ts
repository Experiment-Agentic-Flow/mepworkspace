import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpoolTagComponent } from './spool-tag.component';

describe('SpoolTagComponent', () => {
  let component: SpoolTagComponent;
  let fixture: ComponentFixture<SpoolTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpoolTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SpoolTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
