// =========================================================================
// Custom Commands Global — Korabo Automated Testing Suite
// =========================================================================

Cypress.Commands.add('clickReady', (selector) => {
  cy.get(selector, { timeout: 10000 })
    .should('be.visible')
    .should(($el) => {
      expect($el[0].onclick).to.be.a('function');
    })
    .click();
});

Cypress.Commands.add('loginKorabo', (nim = '20230001', password = 'dhio') => {
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();
  cy.intercept('GET', '**/groups').as('getGroups');
  cy.visit('http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/');
  cy.get('#login-nim', { timeout: 10000 }).should('be.visible').clear().type(nim);
  cy.get('#login-pass').should('be.visible').clear().type(password);
  cy.get('#login-form button[type="submit"]').click();
  cy.wait('@getGroups', { timeout: 15000 });
  cy.contains('Workspace Kamu', { timeout: 10000 }).should('be.visible');
});