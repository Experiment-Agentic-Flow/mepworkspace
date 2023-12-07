import { TestBed } from '@angular/core/testing';
import { AuthGuard } from './auth-guard';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { ActivatedRouteSnapshot } from '@angular/router';

describe('AuthGuard', () => {
  var authGuard: AuthGuard;
  const localStorage: Storage = window.localStorage;
  const messageHandlerService = {
    sendRequest: jest.fn().mockReturnValue(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AuthGuard, { provide: DotNetRequestMessageService, useValue: messageHandlerService }],
    }).compileComponents(); // compile template and css
  });

  beforeEach(() => {
    localStorage.clear();
    authGuard = TestBed.inject(AuthGuard);
  });

  it('should be false, because token is without exp property', () => {
    const result = authGuard.checkExpProp('test');
    expect(result).toBe(false);
  });

  it('should be true, because token is with exp property', () => {
    const tokenWithExpProperty =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjEyMzQ1Njc4OTB9.Ev7tjNe1-zHZvSeoeEplJ1_xxfWLawVbp_EJXAsdzJU';
    const result = authGuard.checkExpProp(tokenWithExpProperty);
    expect(result).toBe(true);
  });

  it('should be false because token is valide until 2009', () => {
    const tokenWithExpProperty =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjEyMzQ1Njc4OTB9.Ev7tjNe1-zHZvSeoeEplJ1_xxfWLawVbp_EJXAsdzJU';
    const result = authGuard.checkTokenExpiration(tokenWithExpProperty);
    expect(result).toBe(false);
  });

  it('should be true because token is valide until 2040', () => {
    const tokenWithExpProperty =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjIyMzQ1Njc4OTB9.GmNihM39hoDVCcbHZnYzKjgE9eBIh_nSOz0PgclAhJg';
    const result = authGuard.checkTokenExpiration(tokenWithExpProperty);
    expect(result).toBe(true);
  });


   it('should be false because token is valide until 2009', () => {
    const next = {
      queryParams: {
        accesstoken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjEyMzQ1Njc4OTB9.Ev7tjNe1-zHZvSeoeEplJ1_xxfWLawVbp_EJXAsdzJU',
      },
    };

    const result = authGuard.canActivate(next as unknown as ActivatedRouteSnapshot);
    expect(result).toBe(false);
  });

  it('should be true because token is valide until 2040', () => {
    var spy = jest.spyOn(messageHandlerService, 'sendRequest');
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjIyMzQ1Njc4OTB9.GmNihM39hoDVCcbHZnYzKjgE9eBIh_nSOz0PgclAhJg";
    const next = {
      queryParams: {
        accesstoken:token,
      },
    };

    const result = authGuard.canActivate(next as unknown as ActivatedRouteSnapshot);
    expect(spy).toHaveBeenCalledWith('ValidateAccesstoken', [token])
    expect(result).toBe(true);
  });


  it('should keep the access if we have already a valid one on the local storage', () => {
    const exceptedToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjIyMzQ1Njc4OTB9.GmNihM39hoDVCcbHZnYzKjgE9eBIh_nSOz0PgclAhJg";

    localStorage.setItem('token', exceptedToken);
    var spy = jest.spyOn(messageHandlerService, 'sendRequest');
    const token = "invalid token";
    
    const next = {
      queryParams: {
        accesstoken:token,
      },
    };

    const result = authGuard.canActivate(next as unknown as ActivatedRouteSnapshot);
    expect(spy).toHaveBeenCalledWith('ValidateAccesstoken', [exceptedToken])
    expect(result).toBe(true);
  });



});
