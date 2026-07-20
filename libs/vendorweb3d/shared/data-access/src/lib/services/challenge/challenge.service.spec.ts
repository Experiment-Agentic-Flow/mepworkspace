import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { Vendorweb3dSharedDataAccessModule } from '../../vendorweb3d-shared-data-access.module';
import { ChallengeService } from './challenge.service';

describe('ChallengeService', () => {
  let challengeService: ChallengeService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [ChallengeService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });

    challengeService = TestBed.inject(ChallengeService);
  });

  it('should be created', () => {
    expect(challengeService).toBeTruthy();
  });

  describe('challengeURL', () => {
    it('should get challenge url', () => {
      const expectedUrl = baseUri + '/challenge';
      expect(challengeService.getChallengeUrl()).toBe(expectedUrl);
    });
  });

  describe('getAltchaChallenge', () => {
    let originalCreateElement: typeof document.createElement;
    let widget: any;

    beforeEach(() => {
      widget = document.createElement('div');
      widget.setAttribute = jest.fn();
      widget.style = { display: '' };
      widget.addEventListener = jest.fn();
      widget.removeEventListener = jest.fn();
      widget.remove = jest.fn();

      originalCreateElement = document.createElement;

      jest.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        if (tag === 'altcha-widget') {
          return widget;
        }
        return originalCreateElement.call(document, tag);
      });
      jest.spyOn(document.body, 'appendChild').mockImplementation((el: any) => el);
    });

    afterEach(() => {
      (document.createElement as jest.Mock).mockRestore?.();
      (document.body.appendChild as jest.Mock).mockRestore?.();
      jest.useRealTimers();
    });

    it('should set widget attributes and append to body', async () => {
      challengeService.getAltchaChallenge();
      expect(widget.setAttribute).toHaveBeenCalledWith('challengeurl', challengeService.getChallengeUrl());
      expect(widget.setAttribute).toHaveBeenCalledWith('auto', 'onload');
      expect(widget.setAttribute).toHaveBeenCalledWith('floating', '');
      expect(widget.setAttribute).toHaveBeenCalledWith('hidelogo', '');
      expect(widget.style.display).toBe('none');
      expect(document.body.appendChild).toHaveBeenCalledWith(widget);
      expect(widget.addEventListener).toHaveBeenCalledWith('statechange', expect.any(Function));
    });

    it('should resolve with payload when verified', async () => {
      const promise = challengeService.getAltchaChallenge();
      const event = new CustomEvent('statechange', {
        detail: { state: 'verified', payload: 'token123' },
      });

      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      handler(event);

      await expect(promise).resolves.toBe('token123');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });

    it('should reject with "Altcha unverified" when state is unverified', async () => {
      const promise = challengeService.getAltchaChallenge();
      const event = new CustomEvent('statechange', {
        detail: { state: 'unverified' },
      });

      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      handler(event);

      await expect(promise).rejects.toThrow('Altcha unverified');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });

    it('should reject with error message when state is error', async () => {
      const promise = challengeService.getAltchaChallenge();
      const event = new CustomEvent('statechange', {
        detail: { state: 'error', error: 'Something went wrong' },
      });

      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      handler(event);

      await expect(promise).rejects.toThrow('Something went wrong');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });

    it('should reject with unexpected event message for unknown state', async () => {
      const promise = challengeService.getAltchaChallenge();
      const event = new CustomEvent('statechange', {
        detail: { state: 'unknown' },
      });

      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      handler(event);

      await expect(promise).rejects.toThrow('Altcha unexpected event: unknown');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });

    it('should not resolve or reject when state is verifying', async () => {
      const promise = challengeService.getAltchaChallenge();
      const event = new CustomEvent('statechange', {
        detail: { state: 'verifying' },
      });

      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      handler(event);

      let settled = false;
      promise.finally(() => {
        settled = true;
      });

      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(settled).toBe(false);
      expect(widget.removeEventListener).not.toHaveBeenCalled();
      expect(widget.remove).not.toHaveBeenCalled();
    });
  });
});
