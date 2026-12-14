describe('Test scenario: Rollen en profiel', function () {

  it('Rollen-1: Eigen naam wijzigen via het profiel', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/settings/profile');

    cy.get('#name').clear().type('Test Werknemer');
    cy.get('#name').should('have.value', 'Test Werknemer');
    cy.contains('button', 'Save').click();

    cy.contains('Saved').should('be.visible');

    cy.reload();

    cy.get('#name').should('have.value', 'Test Werknemer');
  });

  it('Rollen-2: Profiel van een collega aanpassen', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.task('tinker', "echo App\\Models\\User::where('email', 'collega@geoprofs.test')->value('id');").then(function (id) {
      cy.wrap(id).as('collegaId');
    });

    cy.get('@collegaId').then(function (collegaId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'PATCH',
          url: 'http://localhost:8000/settings/profile',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
          body: { id: collegaId, name: 'Gehackt', email: 'test@geoprofs.test' },
          failOnStatusCode: false,
        });
      });
    });

    cy.task('tinker', "echo App\\Models\\User::where('email', 'collega@geoprofs.test')->value('name');").should('not.contain', 'Gehackt');

    cy.visit('http://localhost:8000/settings/profile');
    cy.get('#name').clear().type('Test Werknemer');
    cy.contains('button', 'Save').click();
    cy.contains('Saved').should('be.visible');
  });

  it('Rollen-3: Werknemer opent de bezettingsplanning', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request({
      url: 'http://localhost:8000/staffing-plans',
      failOnStatusCode: false,
    }).its('status').should('eq', 403);
  });

  it('Rollen-4: Manager opent de bezettingsplanning', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request('http://localhost:8000/staffing-plans').then(function (response) {
      expect(response.status).to.eq(200);
      expect(response.body.afdeling).to.eq('Afdeling 1');
      expect(response.body.standaard_minimum).to.eq(1);
    });
  });

  it('Rollen-5: Werknemer wijzigt de goedkeuringsprocedure', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.getCookie('XSRF-TOKEN').then(function (cookie) {
      cy.request({
        method: 'PUT',
        url: 'http://localhost:8000/procedure/afdeling/1',
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        body: { approver_role: 'manager', required_approvals: 1, description: 'Rollen-5' },
        failOnStatusCode: false,
      }).its('status').should('eq', 403);
    });

    cy.request('http://localhost:8000/procedure/afdeling/1').its('body.description').should('not.eq', 'Rollen-5');
  });

  it('Rollen-6: Manager wijzigt de goedkeuringsprocedure', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.getCookie('XSRF-TOKEN').then(function (cookie) {
      cy.request({
        method: 'PUT',
        url: 'http://localhost:8000/procedure/afdeling/1',
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        body: { approver_role: 'manager', required_approvals: 3, description: 'Rollen-6' },
        failOnStatusCode: false,
      }).its('status').should('eq', 403);
    });

    cy.request('http://localhost:8000/procedure/afdeling/1').its('body.description').should('not.eq', 'Rollen-6');
  });

  it('Rollen-7: Werknemer opent het afwezigheidsoverzicht', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request({
      url: 'http://localhost:8000/afwezigheid-inzien',
      failOnStatusCode: false,
    }).its('status').should('eq', 403);
  });

  it('Rollen-8: Manager opent het afwezigheidsoverzicht', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/afwezigheid-inzien');

    cy.url().should('eq', 'http://localhost:8000/afwezigheid-inzien');
    cy.contains('h1', 'Afwezigheid inzien').should('be.visible');
    cy.contains('afdeling Afdeling 1').should('be.visible');
    cy.contains('Afwezig').should('be.visible');
    cy.contains('Aanwezig').should('be.visible');
  });

});