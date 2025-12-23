import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateUiModule } from './hcui-takeoff-estimate-ui.module';
import { windowProvider, WindowToken } from './window';

describe('HcuiTakeoffEstimateUiModule', () => {
  const mockWindow = {
    location: { href: 'http://test.com' },
    document: {},
    navigator: {},
    // Add other properties as needed
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateUiModule.forRoot()],
    }).compileComponents();
  });
  
  TestBed.configureTestingModule({
    providers: [{ provide: WindowToken, useValue: mockWindow }],
  });

  it('should create', () => {
    expect(HcuiTakeoffEstimateUiModule).toBeDefined();
  });

  describe('windowProvider', () => {
    it('should return the global window object', () => {
      const result = windowProvider();

      expect(result).toBe(window);
    });

    it('should return an object with window properties', () => {
      const result = windowProvider();

      expect(result).toHaveProperty('document');
      expect(result).toHaveProperty('navigator');
      expect(result).toHaveProperty('location');
    });
  });

  describe('WindowToken', () => {
    it('should be defined as an InjectionToken', () => {
      expect(WindowToken).toBeDefined();
      expect(WindowToken.toString()).toContain('Window');
    });
  });
});
