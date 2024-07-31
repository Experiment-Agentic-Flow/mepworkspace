import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BaseApiService } from './base-api.service';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { HttpParams } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';

describe('BaseApiService', () => {
  let service: BaseApiService;
  let httpTestingController: HttpTestingController;
  const url = 'https://test.trimpleapi.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BaseApiService,
        {
          provide: DotNetRequestMessageService,
          useValue: {
            sendRequestAsync: jest.fn().mockResolvedValue('mock-access-token'),
          },
        },
      ],
    });

    service = TestBed.inject(BaseApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', async () => {
    // Arrange
    const mockAccessToken = 'mock-access-token';
    jest.spyOn(service.messageHandler, 'sendRequestAsync').mockResolvedValue(mockAccessToken);

    // Assert
    expect(service).toBeTruthy();
    expect(service.messageHandler.sendRequestAsync).toHaveBeenCalled();
  });

  it('should get access token', async () => {
    // Arrange
    const mockAccessToken = 'mock-access-token';
    const sendRequestSpy = jest
      .spyOn(service.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(mockAccessToken));

    // Act
    const result = await firstValueFrom(service.getAccessToken());

    // Assert
    expect(sendRequestSpy).toHaveBeenCalledWith('GetValidAccessToken');
    expect(result).toEqual(mockAccessToken);
  });

  it('should initialize headers', (done) => {
    // Arrange
    const mockAccessToken = 'mock-access-token';
    const mockUserKey = 'mock-user-key';
    const mockApiKey = 'mock-api-key';

    jest.spyOn(service, 'getAccessToken').mockReturnValue(of(mockAccessToken));
    jest.spyOn(service.messageHandler, 'sendRequestAsync').mockImplementation((arg: string) => {
      switch (arg) {
        case 'GetSysqueUserKey':
          return Promise.resolve(mockUserKey);
        case 'GetBuildingDataApiKey':
          return Promise.resolve(mockApiKey);
        default:
          return Promise.resolve('');
      }
    });

    const createBasicHeadersSpy = jest.spyOn(service, 'createBasicHeaders');

    // Act
    service.initHeaders();

    // Assert
    setTimeout(() => {
      expect(service.accessToken).toEqual(mockAccessToken);
      expect(service.userKey).toEqual(mockUserKey);
      expect(service.apiKey).toEqual(mockApiKey);
      expect(createBasicHeadersSpy).toHaveBeenCalled();
      done();
    });
  });

  it('should handle HTTP error', () => {
    // Arrange
    const mockReason = { status: 404 };
    const method = 'GET';
    
    // Act
    const result = service.handleHttpError(mockReason, method, url);

    // Assert
    const expectedErrorMessage = `HTTP Exception occurred - HttpError 404\r\nMethod: ${method} - Url: ${url}`;
    const expectedErrorMessageFull = `${expectedErrorMessage}\r\nReason: ${JSON.stringify(mockReason)}`;


    expect(result).toBe(expectedErrorMessageFull);
  });

  it('should handle undefined error', () => {
    // Arrange
    const method = 'POST';
    const body = { data: 'some data' };

    // Act
    const result = service.handleUndefinedError(method, url, body);

    // Assert
    const expectedErrorMessage = `Exception occurred\r\nMethod: ${method} - Url: ${url}`;
    const expectedErrorMessageFull = `${expectedErrorMessage}\r\nBody: ${JSON.stringify(body)}`;

    expect(result).toEqual(expectedErrorMessageFull);
  });

  it('should handle GET requests', async () => {
    // Arrange
    const expectedResult = { result: 'success' };

    // Act
    service.get(url, null).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('GET');
    req.flush(expectedResult);
  });

  it('should handle GET requests with null', async () => {

    // Act
    service.get(url, null).catch((error) => {
      // Assert
      expect(error).toBe(`Exception occurred\r\nMethod: GET - Url: ${url}`);
    });
  });

  it('should handle GET requests with params ', async () => {
    // Arrange
    const expectedResult = { result: 'success' };
    const param = new HttpParams().set('test', 'test');

    // Act
    service.get(url, param).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

  it('should handle POST requests', async () => {
    // Arrange
    const requestBody = { data: 'some data' };
    const expectedResult = { result: 'success' };

    // Act
    service.post(url, requestBody).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

  it('should handle POST requests with null', async () => {
    // Arrange
    const requestBody = undefined;

    // Act
    service.post(url, requestBody).catch((error) => {
      // Assert
      expect(error).toBe(`Exception occurred\r\nMethod: POST - Url: ${url}`);
    });
  });

  it('should handle PUT requests', async () => {
    // Arrange
    const requestBody = { data: 'updated data' };
    const expectedResult = { result: 'success' };

    // Act
    service.put(url, requestBody).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('PUT');
    expect(req.request.body).toEqual(requestBody);
    req.flush(expectedResult);
  });

  it('should handle PATCH requests', async () => {
    // Arrange
    const requestBody = { data: 'patched data' };
    const expectedResult = { result: 'success' };

    // Act
    service.patch(url, requestBody).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('PATCH');
    expect(req.request.body).toEqual(requestBody);
    req.flush(expectedResult);
  });

  it('should handle DELETE requests', async () => {
    // Arrange
    const expectedResult = { result: 'success' };

    // Act
    service.delete(url, null).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
    req.flush(expectedResult);
  });

  it('should handle DELETE requests', async () => {
    // Arrange
    const expectedResult = { result: 'success' };

    // Act
    service.delete(url, {}).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
    req.flush(expectedResult);
  });

  it('should handle DELETE requests', async () => {
    // Arrange
    const expectedResult = undefined;

    // Act
    service.delete(url, {}).then((result) => {
      // Assert
      expect(result).toEqual(expectedResult);
    });

    // Assert
    const req = httpTestingController.expectOne(url);
    expect(req.request.method).toEqual('DELETE');
  });
});
