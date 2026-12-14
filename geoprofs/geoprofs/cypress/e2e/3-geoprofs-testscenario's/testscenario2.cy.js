describe('Test scenario: Verlof aanvragen', function () {

  it('Aanvragen-1: Geldige verlofaanvraag indienen', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('select').select('Vakantie');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Aanvragen-1');
    cy.get('textarea').should('have.value', 'Aanvragen-1');

    cy.get('button[type="submit"]').click();

    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');
    cy.get('tr').filter(':contains("Vakantie: Aanvragen-1")').filter(':contains("21-12-2026")').should('be.visible');
    cy.get('tr').filter(':contains("Vakantie: Aanvragen-1")').filter(':contains("21-12-2026")').should('contain', 'In behandeling');
  });

  it('Aanvragen-2: Aantal werkdagen wordt berekend', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-27');

    cy.contains('Aantal werkdagen').find('span').should('have.text', '5');
  });

  it('Aanvragen-3: Einddatum voor de begindatum', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('input[type="date"]').eq(0).type('2026-12-23');
    cy.get('input[type="date"]').eq(1).type('2026-12-21');

    cy.contains('Aantal werkdagen').find('span').should('have.text', '0');
    cy.get('button[type="submit"]').should('be.disabled');

    cy.getCookie('XSRF-TOKEN').then(function (cookie) {
      cy.request({
        method: 'POST',
        url: 'http://localhost:8000/verlof-aanvragen',
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        body: { start_date: '2026-12-23', end_date: '2026-12-21', reason: 'Vakantie: Aanvragen-3' },
        failOnStatusCode: false,
        followRedirect: false,
      }).its('status').should('eq', 302);
    });

    cy.visit('http://localhost:8000/mijn-aanvragen');

    cy.contains('Vakantie: Aanvragen-3').should('not.exist');
  });

  it('Aanvragen-4: Verlof aanvragen in het verleden', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('input[type="date"]').eq(0).should('have.attr', 'min');

    cy.getCookie('XSRF-TOKEN').then(function (cookie) {
      cy.request({
        method: 'POST',
        url: 'http://localhost:8000/verlof-aanvragen',
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        body: { start_date: '2025-01-06', end_date: '2025-01-08', reason: 'Vakantie: Aanvragen-4' },
        failOnStatusCode: false,
        followRedirect: false,
      }).its('status').should('eq', 302);
    });

    cy.visit('http://localhost:8000/mijn-aanvragen');

    cy.contains('Vakantie: Aanvragen-4').should('not.exist');
  });

  it('Aanvragen-5: Alleen weekenddagen aanvragen', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('input[type="date"]').eq(0).type('2026-12-26');
    cy.get('input[type="date"]').eq(1).type('2026-12-27');

    cy.contains('Aantal werkdagen').find('span').should('have.text', '0');
    cy.get('button[type="submit"]').should('be.disabled');
  });

  it('Aanvragen-6: Opmerking langer dan 200 tekens', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('textarea').should('have.attr', 'maxlength', '200');

    cy.getCookie('XSRF-TOKEN').then(function (cookie) {
      cy.request({
        method: 'POST',
        url: 'http://localhost:8000/verlof-aanvragen',
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        body: { start_date: '2026-12-21', end_date: '2026-12-23', reason: 'Vakantie: ' + 'a'.repeat(210) },
        failOnStatusCode: false,
        followRedirect: false,
      }).its('headers.location').should('not.include', '/mijn-aanvragen');
    });

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: ' . str_repeat('a', 210))->count();").should('eq', '0');
  });

  it('Aanvragen-7: Formulier leegmaken', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('select').select('Ziek');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Aanvragen-7');

    cy.contains('button', 'Leegmaken').click();

    cy.get('select').should('have.value', 'Vakantie');
    cy.get('input[type="date"]').eq(0).should('have.value', '');
    cy.get('input[type="date"]').eq(1).should('have.value', '');
    cy.get('textarea').should('have.value', '');
  });

  it('Aanvragen-8: Meer dagen aanvragen dan het saldo', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');

    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2027-03-31');
    cy.get('textarea').type('Aanvragen-8');

    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/verlof-aanvragen');

    cy.visit('http://localhost:8000/mijn-aanvragen');

    cy.contains('Vakantie: Aanvragen-8').should('not.exist');
  });

});