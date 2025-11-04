import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLandingPageComponent } from './estimate-landing-page.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, WritableSignal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SvgIconRegistryService, SvgLoader } from 'angular-svg-icon';
import { of } from 'rxjs';

describe('EstimateLandingPageComponent', () => {
  let component: EstimateLandingPageComponent;
  let fixture: ComponentFixture<EstimateLandingPageComponent>;
  let mockSelectedEstimateSignal: WritableSignal<any>;

  beforeEach(async () => {
    mockSelectedEstimateSignal = signal(null);

    const mockEstimatesApi = {
      selectedEstimate: mockSelectedEstimateSignal,
    } as unknown as EstimatesApi;

    const mockSvgLoader = {
      getSvg: () => of('<svg></svg>'),
    } as unknown as SvgLoader;

    await TestBed.configureTestingModule({
      imports: [
        EstimateLandingPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SvgIconRegistryService,
        { provide: SvgLoader, useValue: mockSvgLoader },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateLandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('EstimatesApi integration (lines 14-19)', () => {
    it('should inject EstimatesApi via constructor', () => {
      expect(component['estimatesApi']).toBeDefined();
    });

    it('should initialize selectedEstimate from EstimatesApi.selectedEstimate signal', () => {
      expect(component['selectedEstimate']).toBeDefined();
      expect(component['selectedEstimate']).toBe(mockSelectedEstimateSignal);
    });

    it('should compute estimateName as empty string when selectedEstimate is null', () => {
      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName as empty string when selectedEstimate is undefined', () => {
      mockSelectedEstimateSignal.set(undefined as any);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName from selectedEstimate.name when estimate is provided', () => {
      const mockEstimate = { id: '123', name: 'Test Estimate Project' } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('Test Estimate Project');
    });

    it('should compute estimateName as empty string when selectedEstimate has no name property', () => {
      const mockEstimate = { id: '456' } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName as empty string when selectedEstimate.name is null', () => {
      const mockEstimate = { id: '789', name: null } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should reactively update estimateName when selectedEstimate signal changes', () => {
      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('');

      const estimate1 = { id: '1', name: 'First Estimate' } as any;
      mockSelectedEstimateSignal.set(estimate1);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('First Estimate');

      const estimate2 = { id: '2', name: 'Second Estimate' } as any;
      mockSelectedEstimateSignal.set(estimate2);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('Second Estimate');

      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('');
    });
  });
});
