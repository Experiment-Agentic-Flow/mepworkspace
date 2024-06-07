import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleItemLibraryComponent } from './trimble-item-library.component';

describe('TrimbleItemLibraryComponent', () => {
  let component: TrimbleItemLibraryComponent;
  let fixture: ComponentFixture<TrimbleItemLibraryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrimbleItemLibraryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TrimbleItemLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
