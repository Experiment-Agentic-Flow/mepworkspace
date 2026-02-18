import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('AppComponent', () => {
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;

  beforeEach(async () => {
    mockMepAuthenticateFacade = {
      sessionToken$: new Subject<SessionToken>(),
      authenticatedLogin: jest.fn(),
      logout: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade }],
    }).compileComponents();
  });

  it('should be created', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });
});
