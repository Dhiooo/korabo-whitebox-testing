/// <reference types="cypress" />

// =========================================================================
// TC-TSK-01 — Pengujian Penambahan dan Penugasan Item pada Papan Kanban
// Mencakup: Tambah tugas belum ditugaskan & Berikan tugas ke anggota
// =========================================================================

const GROUP_NAME = `Grup Kanban ${Date.now().toString().slice(-4)}`;
const TASK_NAME = 'Implementasi Modul E2E';
let adminMemberId = '';

describe('TC-TSK-01 — Fitur Manajemen Tugas Kanban', () => {
  before(() => {
    cy.viewport(1366, 768);
    cy.intercept('POST', '**/groups').as('createGroup');
    cy.loginKorabo('20230001', 'dhio');

    cy.clickReady('#show-create-modal');
    cy.get('#new-group-name').type(GROUP_NAME);
    cy.get('#add-group-form button[type="submit"]').click();
    cy.wait('@createGroup');
  });

  beforeEach(() => {
    cy.viewport(1366, 768);
    cy.intercept('GET', '**/groups/*/members').as('getMembers');
    cy.loginKorabo('20230001', 'dhio');
    cy.contains(GROUP_NAME).click();
    cy.wait('@getMembers').then((interception) => {
      adminMemberId = String(interception.response.body[0].id);
    });
  });

  it('TC-TSK-01a: Berhasil menambahkan tugas baru ke bagian Belum Ditugaskan', () => {
    cy.intercept('POST', '**/tasks').as('createTask');

    cy.clickReady('#show-task-modal');
    cy.get('#task-title').should('be.visible').type(TASK_NAME);
    cy.get('#task-desc').type('Deskripsi pengujian tambah tugas otomatis');
    cy.get('#add-task-form button[type="submit"]').click();

    cy.wait('@createTask').its('response.statusCode').should('eq', 201);
    cy.get('#unassigned-list').should('contain', TASK_NAME);
  });

  it('TC-TSK-01b: Berhasil memberikan tugas dari backlog ke anggota kelompok', () => {
    cy.intercept('PUT', '**/tasks/*/assign').as('assignTask');

    cy.window().then((win) => {
      cy.stub(win, 'prompt').returns(adminMemberId);
    });

    cy.contains('#unassigned-list .task-assign-row', TASK_NAME).within(() => {
      cy.get('.more-info-link').click();
    });

    cy.contains('#unassigned-list button', 'Berikan Tugas').should('be.visible').click();
    cy.wait('@assignTask').its('response.statusCode').should('eq', 200);
    cy.get('#unassigned-list').should('not.contain', TASK_NAME);
    cy.get('.accordion-item').should('contain', '(1 Tugas)');
  });
});