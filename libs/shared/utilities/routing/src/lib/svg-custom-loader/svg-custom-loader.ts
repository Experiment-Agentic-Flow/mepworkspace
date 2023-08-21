import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SvgLoader } from 'angular-svg-icon';
import { Observable } from 'rxjs';

export class SvgCustomLoader extends SvgLoader {
  constructor(private http: HttpClient) {
    super();
  }

  getSvg(url: string): Observable<string> {
    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.append('skipIntercept', 'true');

    return this.http.get(url, { responseType: 'text', headers: httpHeaders });
  }
}

export function svgCustomLoaderFactory(http: HttpClient) {
  return new SvgCustomLoader(http);
}
