import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { MockService } from 'ng-mocks';
import { AppComponent } from './app.component';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { environment } from '../environments/environment';
import { Directive, Input } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}
describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockRouter: any;

  beforeEach(async () => {
    mockRouter = {
      events: new Subject(),
      url: '',
    };
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([])],
      declarations: [LayoutComponent, MepSpinnerDirectiveStub, AppComponent],
      providers: [
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call initializeGainsight on the aptrinsicService', () => {
      const aptrinsicService = TestBed.inject(AptrinsicService);
      const initializeGainsightSpy = jest.spyOn(aptrinsicService, 'initializeGainsight');

      fixture.detectChanges();

      expect(initializeGainsightSpy).toHaveBeenCalledWith(environment.aptrinsicKey);
    });

    it('should set showSpinner to true initially', () => {
      component.ngOnInit();

      expect(component.showSpinner).toBe(true);
    });

    it('should set showSpinner to false after NavigationEnd event', () => {
      component.ngOnInit();

      mockRouter.events.next(new NavigationEnd(1, '/test', '/test'));

      expect(component.showSpinner).toBe(false);
    });
  });
});
