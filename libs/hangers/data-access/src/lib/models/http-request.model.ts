export class HttpRequest {
    public httpMethod: HttpMethod;
    public path: string;
    public body: any;
  }
  
  export enum HttpMethod {
    GET,
    POST,
    PUT,
    DELETE
  }
  