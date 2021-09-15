import { waitForAsync, TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';

describe('AppModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AppModule]
    }).compileComponents();
  }));

  it('should create AppModule', () => {
    expect(AppModule).toBeDefined();
  });

  describe('ngDoBootstrap()', () => {
    beforeEach(() => {
      const appModule = TestBed.inject(AppModule);
      appModule.ngDoBootstrap();
    });

    it('should create custom element for symbol points', () => {
      expect(customElements.get('symbol-point-editor')).toBeDefined();
    });
  });
});
