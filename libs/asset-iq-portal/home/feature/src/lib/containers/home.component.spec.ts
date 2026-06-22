import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component'; // Adjust path if needed

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Because standalone: false, it must be declared here
      declarations: [HomeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Triggers lifecycle hooks like ngOnInit initially
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct title', () => {
    expect(component.title).toBe('Asset IQ Portal');
  });

  describe('ngOnInit()', () => {
    it('should log an initialization message to the console', () => {
      // Create a Jest spy on console.log and mock it so it doesn't print during test runs
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Explicitly call the lifecycle hook
      component.ngOnInit();

      // Verify it was called with the exact string
      expect(consoleSpy).toHaveBeenCalledWith('HomeComponent initialized');

      // Restore the original console.log behavior
      consoleSpy.mockRestore();
    });
  });
});