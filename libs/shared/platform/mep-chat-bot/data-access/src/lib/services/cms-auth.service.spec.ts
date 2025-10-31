import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CmsAuthService } from "./cms-auth.service";
import { SessionResponse } from "../models/session-response.model";
import { MepChatBotDataAccessConfig } from "../config/mep-chat-bot-data-access.config";

describe('CmsAuthService', () => {
  let mockSessionResponse: SessionResponse;
  let mockConfigStub: MepChatBotDataAccessConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    mockSessionResponse = {
      conversationId: 'mock-conversation-id',
      expiresIn: 3600,
      token: 'mock-token'
    } as SessionResponse;

    mockConfigStub = {
      cmsAuthUrl: 'http://mock-cms-auth-url',
      applicationName: 'MockApp'
    } as MepChatBotDataAccessConfig;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CmsAuthService, 
        { provide: MepChatBotDataAccessConfig, useValue: mockConfigStub }
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    const cmsAuthService = TestBed.inject(CmsAuthService);
    expect(cmsAuthService).toBeTruthy();
  });
  
  it('should call initializeSession on the cmsAuth service', (done) => {
    const cmsAuthService = TestBed.inject(CmsAuthService);

    cmsAuthService.initializeSession(mockConfigStub.applicationName).subscribe(response => {
      expect(response).toEqual(mockSessionResponse);
      done();
    });

    const req = httpTestingController.expectOne(`${cmsAuthService.cmsAuthUrl}/v1/tokens`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ agentName: mockConfigStub.applicationName });

    req.flush(mockSessionResponse);
  });

  it('should call refreshSession on the cmsAuth service', (done) => {
    const cmsAuthService = TestBed.inject(CmsAuthService);

    cmsAuthService.refreshSession("fake-token").subscribe(response => {
      expect(response).toEqual(mockSessionResponse);
      done();
    });

    const req = httpTestingController.expectOne(`${cmsAuthService.cmsAuthUrl}/v1/tokens/refresh`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ token: "fake-token" });

    req.flush(mockSessionResponse);
  });
});