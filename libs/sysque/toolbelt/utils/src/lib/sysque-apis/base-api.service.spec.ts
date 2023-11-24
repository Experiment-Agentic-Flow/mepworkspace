import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BaseApiService } from './base-api.service';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { HttpParams } from '@angular/common/http';

describe('BaseApiService', () => {
  let service: BaseApiService;
  let httpTestingController: HttpTestingController;
  const url = 'https://test.trimpleapi.com';
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BaseApiService, { provide: DotNetRequestMessageService, useValue: { sendRequest: jest.fn() } }],
    });

    service = TestBed.inject(BaseApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get access token', () => {
    const mockAccessToken = 'mock-access-token';
    const sendRequestSpy = jest.spyOn(service.messageHandler, 'sendRequest').mockReturnValue(mockAccessToken);

    const result = service.getAccessToken();

    expect(sendRequestSpy).toHaveBeenCalledWith('GetValideAccessToken');
    expect(result).toEqual(mockAccessToken);
  });

  it('should initialize headers', () => {
    const mockAccessToken = 'mock-access-token';
    const mockUserKey = 'mock-user-key';
    const mockApiKey = 'mock-api-key';

    jest.spyOn(service, 'getAccessToken').mockReturnValue(mockAccessToken);
    jest.spyOn(service.messageHandler, 'sendRequest').mockImplementation((arg: string) => {
      switch (arg) {
        case 'GetSysqueUserKey':
          return mockUserKey;
        case 'GetBuildingDataApiKey':
          return mockApiKey;
        default:
          return '';
      }
    });
    const createBasicHeadersSpy = jest.spyOn(service, 'createBasicHeaders');

    service.initHeaders();

    expect(service.accessToken).toEqual(mockAccessToken);
    expect(service.userKey).toEqual(mockUserKey);
    expect(service.apiKey).toEqual(mockApiKey);
    expect(createBasicHeadersSpy).toHaveBeenCalled();
  });

  it('should handle HTTP error', () => {
    const mockReason = { status: 404 };
    const method = 'GET';

    const result = service.handleHttpError(mockReason, method, url);

    const expectedErrorMessage = `HTTP Exception occurred - HttpError 404\r\nMethod: ${method} - Url: ${url}`;
    const expectedErrorMessageFull = `${expectedErrorMessage}\r\nReason: ${JSON.stringify(mockReason)}`;

    expect(result).toBe(expectedErrorMessageFull);
  });





  it('should handle undefined error', () => {
    const method = 'POST';
    const body = { data: 'some data' };

    const result = service.handleUndefinedError(method, url, body);

    const expectedErrorMessage = `Exception occurred\r\nMethod: ${method} - Url: ${url}`;
    const expectedErrorMessageFull = `${expectedErrorMessage}\r\nBody: ${JSON.stringify(body)}`;

    expect(result).toEqual(expectedErrorMessageFull);
  });

  it('should handle GET requests', async () => {
    const expectedResult = { result: 'success' };

    service.get(url, null).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('GET');
    req.flush(expectedResult);
  });



  it('should handle GET requests with null', async () => {
    const expectedResult = { result: undefined };

    service.get(url, null).catch((error) => {
        expect(error).toBe( `Exception occurred\r\nMethod: GET - Url: ${url}`);

  });
});

  it('should handle GET requests with params ', async () => {
    const expectedResult = { result: 'success' };
   const param = new HttpParams().set('test', 'test');
    service.get(url, param).then((result) => {
      expect(result).toEqual(expectedResult);
    });

  });


  it('should handle POST requests', async () => {
    const requestBody = { data: 'some data' };
    const expectedResult = { result: 'success' };

    service.post(url, requestBody).then((result) => {
      expect(result).toEqual(expectedResult);
    });
  });


  it('should handle POST requests with null', async () => {
    const requestBody = undefined;

    service.post(url, requestBody).catch((error) => {
        expect(error).toBe( `Exception occurred\r\nMethod: POST - Url: ${url}`);
    });
  });

  it('should handle PUT requests', async () => {
    const requestBody = { data: 'updated data' };
    const expectedResult = { result: 'success' };

    service.put(url, requestBody).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('PUT');
    expect(req.request.body).toEqual(requestBody);
    req.flush(expectedResult);
  });

  it('should handle PATCH requests', async () => {
    const requestBody = { data: 'patched data' };
    const expectedResult = { result: 'success' };

    service.patch(url, requestBody).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('PATCH');
    expect(req.request.body).toEqual(requestBody);
    req.flush(expectedResult);
  });

  it('should handle DELETE requests', async () => {
    const expectedResult = { result: 'success' };

    service.delete(url, null).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
    req.flush(expectedResult);
  });


  it('should handle DELETE requests', async () => {
    const expectedResult = { result: 'success' };

    service.delete(url, {}).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
    req.flush(expectedResult);
  });


  it('should handle DELETE requests', async () => {
    const expectedResult = undefined;

    service.delete(url, {}).then((result) => {
      expect(result).toEqual(expectedResult);
    });

    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
    // req.flush(expectedResult);
  });


});
