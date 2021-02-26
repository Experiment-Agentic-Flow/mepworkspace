import * as request from 'request-promise-native';
import { CoreOptions } from 'request';

export class HttpService {
  public headers = {};

  post<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.body = body };
    return this.request('POST', url, true, options);
  }

  postForm<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.formData = {values : body }  };
    return this.request('POST', url, false, options);
  }

  request<T>(method: string, url: string, json: boolean, options: CoreOptions = {}): Promise<T> {
    if (!options.headers) { options.headers = {}; }
    Object.assign(options.headers, this.headers);

    return <any>request(Object.assign({ url, method, json }, options));
  }  
}