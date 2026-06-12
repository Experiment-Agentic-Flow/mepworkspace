import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesFacade } from './api-messages.facade';

describe('ApiMessagesFacade', () => {
  let facade: ApiMessagesFacade;

  beforeEach(() => {
    facade = new ApiMessagesFacade();
  });

  it('publishes messages', () => {
    const message: ApiMessage = {
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
    };

    facade.publish(message);

    expect(facade.messages()).toEqual([message]);
  });

  it('dismisses messages by id', () => {
    facade.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
    });
    facade.publish({
      id: '2',
      kind: 'error',
      message: 'Oops',
      createdAt: 2,
      source: 'app',
    });

    facade.dismiss('1');

    expect(facade.messages().map((message) => message.id)).toEqual(['2']);
  });

  it('clears messages', () => {
    facade.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
    });

    facade.clear();

    expect(facade.messages()).toEqual([]);
  });

  it('detects dedupe keys', () => {
    facade.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
      options: {
        dedupeKey: 'key-1',
      },
    });

    expect(facade.hasDedupeKey('key-1')).toBe(true);
    expect(facade.hasDedupeKey('key-2')).toBe(false);
  });
});
