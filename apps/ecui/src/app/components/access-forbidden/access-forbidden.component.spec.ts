import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UtilityService } from '../../services/Utility.Service';
import { AccessForbiddenComponent } from './access-forbidden.component';

describe('AccessForbiddenComponent', () => {
  let component: AccessForbiddenComponent;
  let fixture: ComponentFixture<AccessForbiddenComponent>;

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
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AccessForbiddenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should call setSignOut after 3 seconds when initialized', fakeAsync(() => {
      const utilityService: UtilityService = TestBed.inject(UtilityService);
      fixture.detectChanges();
      const spy = spyOn(utilityService, 'setSignOut');
      component.ngOnInit();
      tick(3000);
      expect(spy).toHaveBeenCalled();
    }));
  });
});
