/// <reference types="cypress" />

// =========================================================================
// TC-GRP-01 — Pengujian Fitur Pembuatan Grup Kolaborasi Baru
// =========================================================================

const GROUP_NAME = `Grup Baru ${Date.now().toString().slice(-4)}`;

describe('TC-GRP-01 — Fitur Buat Grup Baru', () => {
  beforeEach(() => {
    cy.viewport(1366, 768);
  });

  it('TC-GRP-01: Berhasil membuat grup baru dan tampil di daftar Workspace', () => {
    cy.intercept('POST', '**/groups').as('createGroup');
    cy.loginKorabo('20230001', 'dhio');

    cy.clickReady('#show-create-modal');
    cy.get('#new-group-name').should('be.visible').type(GROUP_NAME);
    cy.get('#add-group-form button[type="submit"]').click();

    cy.wait('@createGroup').its('response.statusCode').should('eq', 201);
    cy.get('#group-list').should('contain', GROUP_NAME);
  });
});