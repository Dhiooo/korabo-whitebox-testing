/// <reference types="cypress" />

// =========================================================================
// TC-AUTH-01 — Pengujian Fitur Autentikasi Login
// Mencakup: Login gagal (password salah) & Login berhasil (kredensial valid)
// =========================================================================

const BASE_URL = 'http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/';

describe('TC-AUTH-01 — Fitur Autentikasi Login', () => {
  beforeEach(() => {
    cy.viewport(1366, 768);
  });

  it('TC-AUTH-01a: Gagal login saat password salah dan muncul notifikasi error', () => {
    cy.visit(BASE_URL);
    cy.get('#login-nim').type('20230001');
    cy.get('#login-pass').type('password_salah');
    cy.get('#login-form button[type="submit"]').click();

    cy.get('#toast-container').should('contain', 'Password salah');
    cy.get('#login-form').should('be.visible');
  });

  it('TC-AUTH-01b: Berhasil login dengan kredensial valid dan masuk ke Workspace', () => {
    cy.loginKorabo('20230001', 'dhio');
    cy.get('#user-display').should('contain', '20230001');
    cy.get('#show-create-modal').should('be.visible');
  });
});