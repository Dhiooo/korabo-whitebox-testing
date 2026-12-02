/// <reference types="cypress" />

// =========================================================================
// TC-KORABO-E2E — Pengujian End-to-End Platform Kolaborasi Korabo
// Alur: Halaman Login -> Login Gagal -> Login Berhasil -> Buat Grup Baru ->
//       Buka Kanban & Tambah Tugas -> Cek Log & Laporan -> Logout
// =========================================================================

const BASE_URL = 'http://localhost/korabo-task-platform-main%20(MODUL%204)/frontend/';
const VALID_NIM = '20230001';
const VALID_PASS = 'dhio';
const GROUP_NAME = `Grup E2E ${Date.now().toString().slice(-4)}`;
const TASK_TITLE = 'Uji Otomasi Cypress';

// Memastikan handler .onclick sudah terpasang oleh JS sebelum tombol diklik
function clickReady(selector) {
  cy.get(selector)
    .should('be.visible')
    .should(($el) => {
      expect($el[0].onclick).to.be.a('function');
    })
    .click();
}

function loginAsStudent() {
  cy.visit(BASE_URL);
  cy.get('#login-nim').clear().type(VALID_NIM);
  cy.get('#login-pass').clear().type(VALID_PASS);
  cy.get('#login-form button[type="submit"]').click();
  cy.contains('Workspace Kamu').should('be.visible');
}

describe('TC-KORABO-E2E — Alur Utama Pengguna Korabo', () => {
  beforeEach(() => {
    cy.viewport(1366, 768);
  });

  it('1. Beranda Login: form autentikasi dan akun percobaan tampil', () => {
    cy.visit(BASE_URL);
    cy.title().should('include', 'korabo');
    cy.get('#login-nim').should('be.visible');
    cy.get('#login-pass').should('be.visible');
    cy.contains('Sign In').should('be.visible');
    cy.contains('Akun Percobaan (Dosen):').should('be.visible');
  });

  it('2. Login Negatif: gagal masuk saat password salah dan toast error muncul', () => {
    cy.visit(BASE_URL);
    cy.get('#login-nim').type(VALID_NIM);
    cy.get('#login-pass').type('password_salah');
    cy.get('#login-form button[type="submit"]').click();

    cy.get('#toast-container').should('contain', 'Password salah');
    cy.get('#login-form').should('be.visible');
  });

  it('3. Login Positif: berhasil masuk dengan kredensial valid ke Workspace', () => {
    loginAsStudent();
    cy.get('#user-display').should('contain', VALID_NIM);
    cy.get('#show-create-modal').should('be.visible');
  });

  it('4. Buat Grup Baru: membuat grup baru dan tampil di daftar workspace', () => {
    cy.intercept('POST', '**/groups').as('createGroup');
    loginAsStudent();

    clickReady('#show-create-modal');
    cy.get('#new-group-name').should('be.visible').type(GROUP_NAME);
    cy.get('#add-group-form button[type="submit"]').click();

    cy.wait('@createGroup').its('response.statusCode').should('eq', 201);
    cy.get('#group-list').should('contain', GROUP_NAME);
  });

  it('5. Kanban & Tambah Tugas: membuka grup dan menambahkan tugas baru', () => {
    cy.intercept('POST', '**/tasks').as('createTask');
    loginAsStudent();

    cy.contains(GROUP_NAME).should('be.visible').click();
    cy.get('#group-name-display').should('contain', GROUP_NAME);

    clickReady('#show-task-modal');
    cy.get('#task-title').should('be.visible').type(TASK_TITLE);
    cy.get('#task-desc').type('Pengujian otomatis end-to-end dengan Cypress');
    cy.get('#add-task-form button[type="submit"]').click();

    cy.wait('@createTask').its('response.statusCode').should('eq', 201);
    cy.get('#kanban-board-container').should('contain', TASK_TITLE);
  });

  it('6. Log Aktivitas, Laporan & Logout: verifikasi log, laporan kinerja, dan keluar akun', () => {
    loginAsStudent();

    cy.contains(GROUP_NAME).should('be.visible').click();

    // Cek Log Aktivitas
    clickReady('#show-activity-btn');
    cy.contains('Log Aktivitas Grup').should('be.visible');
    cy.get('#activities-list').should('contain', TASK_TITLE);
    clickReady('#back-kanban-log');

    // Cek Halaman Laporan Kinerja
    clickReady('#export-report-btn');
    cy.contains('Laporan Kinerja Kelompok').should('be.visible');
    clickReady('#back-kanban-report');

    // Logout dan kembali ke form login
    clickReady('#logout-btn');
    cy.get('#login-form').should('be.visible');
  });
});