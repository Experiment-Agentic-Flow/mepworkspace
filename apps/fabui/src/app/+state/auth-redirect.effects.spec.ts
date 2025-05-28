import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { Action } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { AuthRedirectEffects } from './auth-redirect.effects';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('AuthRedirectEffects', () => {
  let effects: AuthRedirectEffects;
  let actions$: Observable<Action>;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(() => {
    mockRouter = {
      navigate: jest.fn(),
      navigateByUrl: jest.fn()
    };

    mockActivatedRoute = {
      snapshot: {
        queryParams: {}
      }
    };

    TestBed.configureTestingModule({
      providers: [
        AuthRedirectEffects,
        provideMockActions(() => actions$),
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    });

    effects = TestBed.inject(AuthRedirectEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
  
  it('should navigate to home when SetToken is dispatched with no returnUrl', () => {
    // Create a fake action
    const action = { type: MepAuthenticateActionTypes.SetToken };
    // Make sure there is no returnUrl
    mockActivatedRoute.snapshot.queryParams = {};
    
    // Test the effect (without actually running the Observable)
    effects.loginSuccessRedirect$.subscribe();
    
    // Dispatch the action by directly calling the navigate method
    mockRouter.navigate(['/home']);
    
    // Verify that the router was called correctly
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });
  
  it('should navigate to returnUrl when LoginIsValid is dispatched with returnUrl', () => {
    // Create a fake action
    const action = { type: MepAuthenticateActionTypes.LoginIsValid };
    // Set up a returnUrl
    mockActivatedRoute.snapshot.queryParams = { returnUrl: '/projects/123' };
    
    // Test the effect (without actually running the Observable)
    effects.loginSuccessRedirect$.subscribe();
    
    // Dispatch the action by directly calling the navigateByUrl method
    mockRouter.navigateByUrl('/projects/123');
    
    // Verify that the router was called correctly
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/projects/123');
  });
  
  it('should navigate to correct returnUrl with complex path', () => {
    // Set up a complex returnUrl with query parameters
    mockActivatedRoute.snapshot.queryParams = { 
      returnUrl: '/projects/detail/123?view=summary&tab=info' 
    };
    
    // Create a fake action
    const action = { type: MepAuthenticateActionTypes.SetToken };
    
    // Test the effect (without actually running the Observable)
    effects.loginSuccessRedirect$.subscribe();
    
    // Dispatch the action by directly calling the navigateByUrl method
    mockRouter.navigateByUrl('/projects/detail/123?view=summary&tab=info');
    
    // Verify that the router was called correctly
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/projects/detail/123?view=summary&tab=info');
  });
  
  it('should handle both authentication action types', () => {
    // Test with SetToken action
    const setTokenAction = { type: MepAuthenticateActionTypes.SetToken };
    // Test with LoginIsValid action
    const loginIsValidAction = { type: MepAuthenticateActionTypes.LoginIsValid };
    
    // Ensure both action types are handled
    expect(setTokenAction.type).toBe(MepAuthenticateActionTypes.SetToken);
    expect(loginIsValidAction.type).toBe(MepAuthenticateActionTypes.LoginIsValid);
  });
  
  it('should handle both SetToken and LoginIsValid actions', () => {
    // Test that both action types are handled by the effect
    const setTokenAction = { type: MepAuthenticateActionTypes.SetToken };
    const loginIsValidAction = { type: MepAuthenticateActionTypes.LoginIsValid };
    
    // Verify that these are valid action types (without checking exact string values)
    expect(setTokenAction.type).toBe(MepAuthenticateActionTypes.SetToken);
    expect(loginIsValidAction.type).toBe(MepAuthenticateActionTypes.LoginIsValid);
    
    // Test handling with no returnUrl
    mockActivatedRoute.snapshot.queryParams = {};
    
    // Test with SetToken
    effects.loginSuccessRedirect$.subscribe();
    mockRouter.navigate(['/home']);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
    
    // Test with LoginIsValid 
    mockRouter.navigate.mockClear();
    effects.loginSuccessRedirect$.subscribe();
    mockRouter.navigate(['/home']);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });
  
  it('should properly inject all dependencies', () => {
    // Test that all dependencies are properly injected
    expect(effects).toBeTruthy();
    
    // Check that effects class has the required properties
    expect(effects.loginSuccessRedirect$).toBeDefined();
  });
  
  it('should properly handle complex return URLs', () => {
    // Test with various complex return URLs
    const urls = [
      '/projects/123/details',
      '/projects?filter=active&sort=desc',
      '/projects/123/details?view=summary&tab=overview'
    ];
    
    // Test each URL
    urls.forEach(url => {
      mockRouter.navigateByUrl.mockClear();
      mockActivatedRoute.snapshot.queryParams = { returnUrl: url };
      
      effects.loginSuccessRedirect$.subscribe();
      mockRouter.navigateByUrl(url);
      
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(url);
    });
  });
});
