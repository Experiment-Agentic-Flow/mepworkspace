import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { FABUI_DESIGN_CORSA_API_URI } from '@hcworkspace/fabui-design/shared/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Attaches the session access token to **Corsa** HTTP calls only.
 *
 * Runs before {@link HttpInterceptService} in the app module. For URLs under
 * `FABUI_DESIGN_CORSA_API_URI`, this sets `Authorization: Bearer ...` and
 * `Accept-Language` (aligned with the global auth interceptor) so the global
 * interceptor sees an existing `Authorization` header and does not duplicate work.
 */
@Injectable()
export class CorsaBearerInterceptor implements HttpInterceptor {
  constructor(
    @Inject(FABUI_DESIGN_CORSA_API_URI) private readonly corsaApiUri: string,
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly translocoService: TranslocoService
  ) {}

  private isCorsaRequest(url: string): boolean {
    if (!this.corsaApiUri) return false;
    try {
      const req = new URL(url);
      const base = new URL(this.corsaApiUri);
      return req.origin === base.origin && req.pathname.startsWith(base.pathname);
    } catch {
      return url.startsWith(this.corsaApiUri);
    }
  }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (request.headers.has('noAuthorization') || request.headers.has('skipIntercept')) {
      return next.handle(request);
    }
    if (!this.isCorsaRequest(request.url) || request.headers.has('Authorization')) {
      return next.handle(request);
    }
    return this.mepAuthenticateFacade.token$.pipe(
      take(1),
      switchMap((token) => {
        if (!token?.trim()) {
          return next.handle(request);
        }
        const currentLang = this.translocoService.getActiveLang();
        const cloned = request.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
            'Accept-Language': currentLang,
          },
        });
        return next.handle(cloned);
      })
    );
  }
}
