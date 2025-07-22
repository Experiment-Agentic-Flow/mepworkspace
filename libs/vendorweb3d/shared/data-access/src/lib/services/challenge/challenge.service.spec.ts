import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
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
    let originalBodyAppend: typeof document.body.appendChild;
    let widget: any;

    beforeEach(() => {
      widget = document.createElement('div');
      widget.setAttribute = jest.fn();
      widget.style = { display: '' };
      widget.addEventListener = jest.fn();
      widget.removeEventListener = jest.fn();
      widget.remove = jest.fn();

      originalCreateElement = document.createElement;
      originalBodyAppend = document.body.appendChild;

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

    it('should resolve with payload when verified', async () => {
      const promise = challengeService.getAltchaChallenge();
      // Simulate event after widget is created
      const event = new CustomEvent('statechange', {
        detail: { state: 'verified', payload: 'token123' }
      });
      // Find the handler and call it
      setTimeout(() => {
        // Find the handler attached to addEventListener
        const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
        handler(event);
      }, 0);

      await expect(promise).resolves.toBe('token123');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });

    it('should retry up to maxRetryAttempts and reject with error on state "error"', async () => {
      jest.useFakeTimers();
      const errorDetail = { state: 'error', error: 'Something went wrong' };
      const promise = challengeService.getAltchaChallenge();

      // Simulate event after widget is created
      for (let i = 0; i < 3; i++) {
        const event = new CustomEvent('statechange', { detail: errorDetail });
        // Find the handler attached to addEventListener
        const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
        setTimeout(() => handler(event), 0);
        // Fast-forward timers to trigger setTimeout in retry
        jest.runOnlyPendingTimers();
      }

      await expect(promise).rejects.toBe('Something went wrong');
      expect(widget.removeEventListener).toHaveBeenCalledTimes(3);
      expect(widget.remove).toHaveBeenCalledTimes(3);
    });

    it('should retry up to maxRetryAttempts and reject with "Altcha unverified" on state "unverified"', async () => {
      jest.useFakeTimers();
      const unverifiedDetail = { state: 'unverified' };
      const promise = challengeService.getAltchaChallenge();

      // Simulate event after widget is created
      for (let i = 0; i < 3; i++) {
        const event = new CustomEvent('statechange', { detail: unverifiedDetail });
        const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
        setTimeout(() => handler(event), 0);
        jest.runOnlyPendingTimers();
      }

      await expect(promise).rejects.toBe('Altcha unverified');
      expect(widget.removeEventListener).toHaveBeenCalledTimes(3);
      expect(widget.remove).toHaveBeenCalledTimes(3);
    });

    it('should ignore unknown state and not resolve or reject', async () => {
      jest.useFakeTimers();
      const unverifiedDetail = { state: 'unkonwn' };
      const promise = challengeService.getAltchaChallenge();

      // Simulate event after widget is created
      for (let i = 0; i < 3; i++) {
        const event = new CustomEvent('statechange', { detail: unverifiedDetail });
        const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
        setTimeout(() => handler(event), 0);
        jest.runOnlyPendingTimers();
      }

      await expect(promise).rejects.toBe('Altcha unexpected event: unkonwn');
      expect(widget.removeEventListener).toHaveBeenCalledTimes(3);
      expect(widget.remove).toHaveBeenCalledTimes(3);
    });

    it('should retry up to maxRetryAttempts and then resolve if state becomes "verified"', async () => {
      jest.useFakeTimers();
      const verifyingDetail = { state: 'verifying' };
      const verifiedDetail = { state: 'verified', payload: 'token456' };
      const promise = challengeService.getAltchaChallenge();

      // Simulate "verifying" event 2 times
      for (let i = 0; i < 2; i++) {
      const event = new CustomEvent('statechange', { detail: verifyingDetail });
      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      setTimeout(() => handler(event), 0);
      jest.runOnlyPendingTimers();
      }

      // On the 3rd attempt, simulate "verified"
      const handler = (widget.addEventListener as jest.Mock).mock.calls[0][1];
      setTimeout(() => handler(new CustomEvent('statechange', { detail: verifiedDetail })), 0);
      jest.runOnlyPendingTimers();

      await expect(promise).resolves.toBe('token456');
      expect(widget.removeEventListener).toHaveBeenCalled();
      expect(widget.remove).toHaveBeenCalled();
    });
  });
});
