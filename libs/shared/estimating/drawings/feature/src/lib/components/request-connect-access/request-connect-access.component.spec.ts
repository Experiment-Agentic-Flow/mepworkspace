import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockModule } from 'ng-mocks';
import { RequestConnectAccessComponent } from './request-connect-access.component';

describe('RequestConnectAccessComponent', () => {
  let component: RequestConnectAccessComponent;
  let fixture: ComponentFixture<RequestConnectAccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestConnectAccessComponent],
      imports: [
        MockModule(AngularSvgIconModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestConnectAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event when onClose is called', () => {
    jest.spyOn(component.close, 'emit');

    component.onClose();

    expect(component.close.emit).toHaveBeenCalled();
  });
});
