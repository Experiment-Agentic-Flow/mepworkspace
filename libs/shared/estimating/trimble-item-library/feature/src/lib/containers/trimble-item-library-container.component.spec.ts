import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleItemLibraryContainerComponent } from './trimble-item-library-container.component';

describe('TrimbleItemLibraryContainerComponent', () => {
  let component: TrimbleItemLibraryContainerComponent;
  let fixture: ComponentFixture<TrimbleItemLibraryContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrimbleItemLibraryContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TrimbleItemLibraryContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
