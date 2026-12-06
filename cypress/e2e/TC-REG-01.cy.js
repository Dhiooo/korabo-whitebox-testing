/// <reference types="cypress" />

// =========================================================================
// TC-REG-01 — Pengujian Fitur Registrasi Akun Baru
// Mencakup: Registrasi gagal (NIM duplikat) & Registrasi berhasil
// =========================================================================

const BASE_URL = 'http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/';

describe('TC-REG-01 — Fitur Registrasi Akun', () => {
  beforeEach(() => {
    cy.viewport(1366, 768);
    cy.visit(BASE_URL);
    cy.clickReady('#go-register');
  });

  it('TC-REG-01a: Gagal registrasi jika NIM sudah terdaftar', () => {
    cy.intercept('POST', '**/register').as('registerReq');

    cy.get('#reg-name').type('Mahasiswa Duplikat');
    cy.get('#reg-nim').type('20230001');
    cy.get('#reg-email').type(`dup_${Date.now()}@student.umm.ac.id`);
    cy.get('#reg-pass').type('password123');
    cy.get('#register-form button[type="submit"]').click();

    cy.wait('@registerReq').its('response.statusCode').should('not.eq', 201);
    cy.get('#toast-container .toast.error').should('be.visible');
  });

  it('TC-REG-01b: Berhasil registrasi dengan data NIM dan email baru', () => {
    const uniqueSuffix = Date.now().toString().slice(-5);
    cy.intercept('POST', '**/register').as('registerReq');

    cy.get('#reg-name').type(`Praktikan E2E ${uniqueSuffix}`);
    cy.get('#reg-nim').type(`2026${uniqueSuffix}`);
    cy.get('#reg-email').type(`e2e_${uniqueSuffix}@student.umm.ac.id`);
    cy.get('#reg-pass').type('pass1234');
    cy.get('#register-form button[type="submit"]').click();

    cy.wait('@registerReq').its('response.statusCode').should('eq', 201);
    cy.get('#toast-container').should('contain', 'Registrasi berhasil');
    cy.get('#login-form').should('be.visible');
  });
});