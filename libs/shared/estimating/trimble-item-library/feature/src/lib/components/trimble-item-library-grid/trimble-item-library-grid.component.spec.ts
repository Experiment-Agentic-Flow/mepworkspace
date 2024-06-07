import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleItemLibraryGridComponent } from './trimble-item-library-grid.component';

describe('TrimbleItemLibraryGridComponent', () => {
  let component: TrimbleItemLibraryGridComponent;
  let fixture: ComponentFixture<TrimbleItemLibraryGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrimbleItemLibraryGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TrimbleItemLibraryGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
