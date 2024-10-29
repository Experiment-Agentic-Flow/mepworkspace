import { TestBed } from '@angular/core/testing';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { MockService } from 'ng-mocks';
import { AppComponent } from './app.component';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LayoutComponent],
      providers: [
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call initializeGainsight on the aptrinsicService', () => {
      const aptrinsicService = TestBed.inject(AptrinsicService);
      const initializeGainsightSpy = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();

      expect(initializeGainsightSpy).toHaveBeenCalledWith(environment.aptrinsicKey);
    });
  });
});
