/// <reference types="cypress" />

// =========================================================================
// TC-RPT-01 — Pengujian Log Aktivitas, Laporan Kinerja, dan Logout
// Mencakup: Cek Log Aktivitas, Bersihkan Log, Laporan Kinerja, Logout
// =========================================================================

const GROUP_NAME = `Grup Laporan ${Date.now().toString().slice(-4)}`;
const TASK_NAME = 'Tugas Audit Log';

describe('TC-RPT-01 — Fitur Log Aktivitas, Laporan & Logout', () => {
  before(() => {
    cy.viewport(1366, 768);
    cy.intercept('POST', '**/groups').as('createGroup');
    cy.intercept('POST', '**/tasks').as('createTask');

    cy.loginKorabo('20230001', 'dhio');
    cy.clickReady('#show-create-modal');
    cy.get('#new-group-name').type(GROUP_NAME);
    cy.get('#add-group-form button[type="submit"]').click();
    cy.wait('@createGroup');

    cy.contains(GROUP_NAME).click();
    cy.clickReady('#show-task-modal');
    cy.get('#task-title').type(TASK_NAME);
    cy.get('#add-task-form button[type="submit"]').click();
    cy.wait('@createTask');
  });

  beforeEach(() => {
    cy.viewport(1366, 768);
    cy.loginKorabo('20230001', 'dhio');
    cy.contains(GROUP_NAME).click();
  });

  it('TC-RPT-01a: Memverifikasi riwayat pembuatan tugas tercatat pada Log Aktivitas', () => {
    cy.clickReady('#show-activity-btn');
    cy.contains('Log Aktivitas Grup').should('be.visible');
    cy.get('#activities-list').should('contain', TASK_NAME);
  });

  it('TC-RPT-01b: Admin berhasil membersihkan seluruh riwayat aktivitas grup', () => {
    cy.intercept('DELETE', '**/activities/*').as('clearActivities');

    cy.clickReady('#show-activity-btn');
    cy.on('window:confirm', () => true);
    cy.clickReady('#clear-activity-btn');

    cy.wait('@clearActivities').its('response.statusCode').should('eq', 200);
    cy.get('#activities-list').should('contain', 'Belum ada aktivitas tercatat.');
  });

  it('TC-RPT-01c: Memverifikasi tabel rekap kinerja anggota tampil di halaman Laporan', () => {
    cy.clickReady('#export-report-btn');
    cy.contains('Laporan Kinerja Kelompok').should('be.visible');
    cy.get('#report-body').should('contain', '20230001');
  });

  it('TC-RPT-01d: Berhasil keluar dari akun melalui tombol Logout', () => {
    cy.clickReady('#logout-btn');
    cy.get('#login-form').should('be.visible');
  });
});