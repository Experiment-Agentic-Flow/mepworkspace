import { getGreeting } from '../support/app.po';

describe('elementselector', () => {
  beforeEach(() => cy.visit('/'));

  it('should display welcome message', () => {
    getGreeting().contains('Welcome to elementselector!');
  });
});
