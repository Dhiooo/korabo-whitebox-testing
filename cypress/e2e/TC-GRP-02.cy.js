/// <reference types="cypress" />

// =========================================================================
// TC-GRP-02 — Pengujian Pengelolaan & Keanggotaan Grup
// Mencakup: Ganti Nama, Gabung Gagal, Gabung Berhasil, Keluar Grup, Hapus Grup
// =========================================================================

const BASE_URL = 'http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/';
const SUFFIX = Date.now().toString().slice(-4);
const INITIAL_NAME = `Grup Kelola ${SUFFIX}`;
const RENAMED_NAME = `Grup Renamed ${SUFFIX}`;
const MEMBER_NIM = `2028${SUFFIX}`;
const MEMBER_PASS = 'member123';
let sharedGroupCode = '';

describe('TC-GRP-02 — Fitur Gabung & Kelola Grup', () => {
  before(() => {
    cy.viewport(1366, 768);
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();

    // 1. Daftarkan akun anggota uji baru agar tidak bergantung pada akun statis
    cy.intercept('POST', '**/register').as('registerMember');
    cy.visit(BASE_URL);
    cy.clickReady('#go-register');
    cy.get('#reg-name').type(`Anggota Uji ${SUFFIX}`);
    cy.get('#reg-nim').type(MEMBER_NIM);
    cy.get('#reg-email').type(`anggota_${SUFFIX}@student.umm.ac.id`);
    cy.get('#reg-pass').type(MEMBER_PASS);
    cy.get('#register-form button[type="submit"]').click();
    cy.wait('@registerMember').its('response.statusCode').should('eq', 201);

    // 2. Login sebagai admin untuk membuat grup uji & mengambil kode grup 6 karakter
    cy.intercept('POST', '**/groups').as('createGroup');
    cy.loginKorabo('20230001', 'dhio');

    cy.clickReady('#show-create-modal');
    cy.get('#new-group-name').type(INITIAL_NAME);
    cy.get('#add-group-form button[type="submit"]').click();

    cy.wait('@createGroup').then((interception) => {
      sharedGroupCode = interception.response.body.code;
      expect(sharedGroupCode).to.have.length(6);
    });
  });

  beforeEach(() => {
    cy.viewport(1366, 768);
  });

  it('TC-GRP-02a: Berhasil mengubah nama grup melalui tombol Ganti Nama', () => {
    cy.intercept('PUT', '**/groups/*').as('renameGroup');
    cy.loginKorabo('20230001', 'dhio');

    cy.window().then((win) => {
      cy.stub(win, 'prompt').returns(RENAMED_NAME);
    });

    cy.contains('.glass-card', INITIAL_NAME).within(() => {
      cy.contains('button', 'Ganti Nama').click();
    });

    cy.wait('@renameGroup').its('response.statusCode').should('eq', 200);
    cy.get('#group-list').should('contain', RENAMED_NAME);
  });

  it('TC-GRP-02b: Gagal bergabung ke grup apabila kode grup tidak valid', () => {
    cy.intercept('POST', '**/groups/join').as('joinGroup');
    cy.loginKorabo(MEMBER_NIM, MEMBER_PASS);

    cy.clickReady('#show-join-modal');
    cy.get('#join-group-code').should('be.visible').type('ZZZZZZ');
    cy.get('#join-group-form button[type="submit"]').click();

    cy.wait('@joinGroup').its('response.statusCode').should('not.eq', 200);
    cy.get('#toast-container .toast.error').should('be.visible');
  });

  it('TC-GRP-02c: Berhasil bergabung ke grup menggunakan kode grup 6 karakter yang valid', () => {
    cy.intercept('POST', '**/groups/join').as('joinGroup');
    cy.loginKorabo(MEMBER_NIM, MEMBER_PASS);

    cy.clickReady('#show-join-modal');
    cy.get('#join-group-code').should('be.visible').type(sharedGroupCode);
    cy.get('#join-group-form button[type="submit"]').click();

    cy.wait('@joinGroup').its('response.statusCode').should('eq', 200);
    cy.get('#toast-container').should('contain', 'Berhasil bergabung ke grup!');
    cy.get('#group-list').should('contain', RENAMED_NAME);
  });

  it('TC-GRP-02d: Anggota berhasil keluar dari grup melalui tombol Keluar Grup', () => {
    cy.intercept('POST', '**/groups/*/leave').as('leaveGroup');
    cy.loginKorabo(MEMBER_NIM, MEMBER_PASS);

    cy.on('window:confirm', () => true);
    cy.contains('.glass-card', RENAMED_NAME).within(() => {
      cy.contains('button', 'Keluar Grup').click();
    });

    cy.wait('@leaveGroup').its('response.statusCode').should('eq', 200);
    cy.get('#group-list').should('not.contain', RENAMED_NAME);
  });

  it('TC-GRP-02e: Admin berhasil menghapus grup melalui tombol Hapus Grup', () => {
    cy.intercept('DELETE', '**/groups/*').as('deleteGroup');
    cy.loginKorabo('20230001', 'dhio');

    cy.on('window:confirm', () => true);
    cy.contains('.glass-card', RENAMED_NAME).within(() => {
      cy.contains('button', 'Hapus Grup').click();
    });

    cy.wait('@deleteGroup').its('response.statusCode').should('eq', 200);
    cy.get('#group-list').should('not.contain', RENAMED_NAME);
  });
});