import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Injectable({ providedIn: 'root' })
export class AuthGuard {
  constructor(private router: Router, private messageHandler: DotNetRequestMessageService) {}

  canActivate(next: ActivatedRouteSnapshot): boolean | UrlTree | Observable<boolean | UrlTree> {
    return true;
    console.log(next);
    
    const token = next.queryParams['accesstoken'];
    if (
      token &&
      this.checkExpProp(token) &&
      this.checkTokenExpiration(token) &&
      this.messageHandler.sendRequest('ValidateAccesstoken', [token])
    ) {
      localStorage.setItem('token', token);
      return true;
    } 
    
    var tempToken = localStorage.getItem('token');
    if (tempToken && this.checkExpProp(tempToken)) {
       var newToken = this.messageHandler.sendRequest('GetValideAccessToken');
       localStorage.setItem('token', newToken);

        return true;
    }
     
      this.router.navigate(['/no-access']);      return false;
    }
  
  checkTokenExpiration(token: string) {
    console.dir(token);
    
    const tokenExpiration = new Date(jwt_decode(token)['exp'] * 1000);
    const currentTimeStamp = new Date();
    return tokenExpiration > currentTimeStamp;
  }

  checkExpProp(token:string) {
    try {
      return jwt_decode(token)['exp'] !== undefined;
    } 
    catch (error) {
      return false;
    }
  }
}
