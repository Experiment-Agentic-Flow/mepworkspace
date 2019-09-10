import * as request from 'request-promise-native';
import { CoreOptions } from 'request';
import * as fs from 'fs';

export class HttpService {
  public headers = {};

  post<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.body = body };
    return this.request('POST', url, true, options);
  }

  put<T>(url: string, body: any = '', options: CoreOptions = {}): Promise<T> {
    if (body !== '') { options.body = body };
    return this.request('PUT', url, true, options);
  }

  putFile<T>(url: string, file: string): Promise<T> {
    const options: CoreOptions = { formData: { my_file: fs.createReadStream(file) } };
    return this.request('PUT', url, true, options);
  }

  get<T>(url: string): Promise<T> {
    return this.request('GET', url, true);
  }

  delete<T>(url: string): Promise<T> {
    return this.request('DELETE', url, true);
  }

  request<T>(method: string, url: string, json: boolean, options: CoreOptions = {}): Promise<T> {
    if (!options.headers) { options.headers = {}; }
    Object.assign(options.headers, this.headers);

    return <any>request(Object.assign({ url, method, json }, options));
  }  
}