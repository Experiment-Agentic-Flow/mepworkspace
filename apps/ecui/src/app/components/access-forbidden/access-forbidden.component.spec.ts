import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UtilityService } from '../../services/Utility.Service';
import { AccessForbiddenComponent } from './access-forbidden.component';

describe('AccessForbiddenComponent', () => {
  let component: AccessForbiddenComponent;
  let fixture: ComponentFixture<AccessForbiddenComponent>;
  let utilityService: UtilityService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [AccessForbiddenComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    utilityService = TestBed.inject(UtilityService);
    spyOn(utilityService, 'setSignOut');

    fixture = TestBed.createComponent(AccessForbiddenComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });
  });

  describe('automatic sign-out', () => {
    it('should call setSignOut with true after 3 seconds when initialized', fakeAsync(() => {
      fixture.detectChanges();
      tick(3000);
      expect(utilityService.setSignOut).toHaveBeenCalledWith(true);
      expect(utilityService.setSignOut).toHaveBeenCalledTimes(1);
    }));

    it('should not call setSignOut before 3 seconds have elapsed when initialized', fakeAsync(() => {
      fixture.detectChanges();
      tick(2999);
      expect(utilityService.setSignOut).not.toHaveBeenCalled();
      tick(1);
    }));
  });
});
