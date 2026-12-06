/// <reference types="cypress" />

// =========================================================================
// TC-PWD-01 — Pengujian Fitur Lupa Password dan Reset Password
// Mencakup: Validasi gagal (NIM tidak terdaftar) & Reset password berhasil
// =========================================================================

const BASE_URL = 'http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/';
const SUFFIX = Date.now().toString().slice(-5);
const TEST_NIM = `2027${SUFFIX}`;
const TEST_EMAIL = `reset_${SUFFIX}@student.umm.ac.id`;

describe('TC-PWD-01 — Fitur Lupa & Reset Password', () => {
  before(() => {
    cy.viewport(1366, 768);
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
    cy.visit(BASE_URL);
    cy.clickReady('#go-register');
    cy.get('#reg-name').type(`User Reset ${SUFFIX}`);
    cy.get('#reg-nim').type(TEST_NIM);
    cy.get('#reg-email').type(TEST_EMAIL);
    cy.get('#reg-pass').type('lama123');
    cy.get('#register-form button[type="submit"]').click();
    cy.get('#login-form').should('be.visible');
  });

  beforeEach(() => {
    cy.viewport(1366, 768);
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
    cy.visit(BASE_URL);
    cy.clickReady('#go-forgot-password');
  });

  it('TC-PWD-01a: Gagal menghasilkan token reset jika NIM tidak terdaftar', () => {
    cy.intercept('POST', '**/forgot-password').as('forgotReq');

    cy.get('#forgot-nim').type('99999999');
    cy.get('#forgot-email').type('tidak_terdaftar@student.umm.ac.id');
    cy.get('#forgot-password-form button[type="submit"]').click();

    cy.wait('@forgotReq').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.token).to.not.exist;
    });

    cy.get('#toast-container .toast').should('be.visible');
    cy.get('#forgot-password-form').should('be.visible');
  });

  it('TC-PWD-01b: Berhasil membuat token reset dan menyimpan password baru', () => {
    cy.intercept('POST', '**/forgot-password').as('forgotReq');
    cy.intercept('POST', '**/reset-password').as('resetReq');

    cy.get('#forgot-nim').type(TEST_NIM);
    cy.get('#forgot-email').type(TEST_EMAIL);
    cy.get('#forgot-password-form button[type="submit"]').click();

    cy.wait('@forgotReq').its('response.statusCode').should('eq', 200);
    cy.get('#reset-token').should('not.have.value', '');
    cy.get('#reset-pass').type('baru123');
    cy.get('#reset-password-form button[type="submit"]').click();

    cy.wait('@resetReq').its('response.statusCode').should('eq', 200);
    cy.get('#toast-container').should('contain', 'Password berhasil diubah');
    cy.get('#login-form').should('be.visible');
  });
});