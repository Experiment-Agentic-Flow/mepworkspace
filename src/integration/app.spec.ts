// Copyright (c) Trimble Inc. All rights reserved.
import { getGreeting } from '../support/app.po';

describe('productselector', () => {
  beforeEach(() => cy.visit('/'));

  it('should display welcome message', () => {
    getGreeting().contains('Welcome to productselector!');
  });
});
