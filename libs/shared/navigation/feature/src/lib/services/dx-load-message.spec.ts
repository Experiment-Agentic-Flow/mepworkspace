import { DxLoadMessages } from './dx-load-message.model';

describe('DxLoadMessages', () => {
  it('should use en-us when language is not provided', () => {
    const subject = new DxLoadMessages();

    subject.addMessage('test', 'test');

    expect(subject.messages).toEqual({ 'en-US': { test: 'test' } });
  });
});
