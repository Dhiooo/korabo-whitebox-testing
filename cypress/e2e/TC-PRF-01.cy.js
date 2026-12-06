/// <reference types="cypress" />

// =========================================================================
// TC-PRF-01 — Pengujian Siklus Status Tugas & Unggah Bukti PDF
// Mencakup: Mulai (In Progress), Upload PDF & Selesai (Done), Batal Revisi, Hapus Tugas
// =========================================================================

const GROUP_NAME = `Grup Siklus ${Date.now().toString().slice(-4)}`;
const TASK_NAME = 'Laporan Pengujian Otomatis';

describe('TC-PRF-01 — Fitur Progres Status Tugas & Bukti PDF', () => {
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
    cy.get('#task-assignee option').eq(1).then(($opt) => {
      cy.get('#task-assignee').select($opt.val());
    });
    cy.get('#add-task-form button[type="submit"]').click();
    cy.wait('@createTask');
  });

  beforeEach(() => {
    cy.viewport(1366, 768);
    cy.loginKorabo('20230001', 'dhio');
    cy.contains(GROUP_NAME).click();
    cy.get('.accordion-header').first().click();
  });

  it('TC-PRF-01a: Berhasil memulai tugas dari Not Started ke In Progress', () => {
    cy.intercept('PUT', '**/tasks/*/status').as('updateStatus');

    cy.contains('.status-accordion', 'Not Started').click();
    cy.contains('.status-accordion-content .task-assign-row', TASK_NAME).within(() => {
      cy.get('.more-info-link').click();
    });

    cy.contains('button', 'Mulai').should('be.visible').click();
    cy.wait('@updateStatus').its('response.statusCode').should('eq', 200);
  });

  it('TC-PRF-01b: Berhasil melampirkan bukti PDF dan menyelesaikan tugas ke Done', () => {
    cy.intercept('POST', '**/tasks/*/status').as('submitProof');

    cy.contains('.status-accordion', 'In Progress').click();
    cy.contains('.status-accordion-content .task-assign-row', TASK_NAME).within(() => {
      cy.get('.more-info-link').click();
    });

    cy.get('input[type="file"][accept=".pdf"]').selectFile('cypress/fixtures/bukti-tugas.pdf');
    cy.contains('button', 'Kirim & Selesai').click();

    cy.wait('@submitProof').its('response.statusCode').should('eq', 200);
    cy.contains('.status-accordion', 'Done').should('contain', 'Done (1)');
  });

  it('TC-PRF-01c: Berhasil membatalkan status selesai untuk revisi ke In Progress', () => {
    cy.intercept('PUT', '**/tasks/*/status').as('cancelStatus');

    cy.contains('.status-accordion', 'Done').click();
    cy.contains('.status-accordion-content .task-assign-row', TASK_NAME).within(() => {
      cy.get('.more-info-link').click();
    });

    cy.contains('a', 'Lihat PDF').should('be.visible');
    cy.on('window:confirm', () => true);
    cy.contains('button', 'Batal').click();

    cy.wait('@cancelStatus').its('response.statusCode').should('eq', 200);
    cy.contains('.status-accordion', 'In Progress').should('contain', 'In Progress (1)');
  });

  it('TC-PRF-01d: Admin berhasil menghapus tugas dari papan Kanban', () => {
    cy.intercept('DELETE', '**/tasks/*').as('deleteTask');

    cy.contains('.status-accordion', 'In Progress').click();
    cy.contains('.status-accordion-content .task-assign-row', TASK_NAME).within(() => {
      cy.get('.more-info-link').click();
    });

    cy.on('window:confirm', () => true);
    cy.contains('button', 'Hapus').click();

    cy.wait('@deleteTask').its('response.statusCode').should('eq', 200);
    cy.get('#kanban-board-container').should('not.contain', TASK_NAME);
  });
});