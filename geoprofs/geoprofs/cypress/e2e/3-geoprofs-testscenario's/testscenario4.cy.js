describe('Test scenario: Verlofsaldo', function () {

  it('Saldo-1: Saldo bekijken op het dashboard', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();

    cy.url().should('eq', 'http://localhost:8000/dashboard');
    cy.contains('Opgenomen verlof').should('be.visible');
    cy.contains('Resterend tegoed').should('be.visible');
    cy.contains('p', 'In behandeling').should('be.visible');
    cy.contains('p', 'Resterend tegoed').parent().find('.text-3xl').should('contain', 'dag');
    cy.contains('p', 'Opgenomen verlof').parent().should('contain', 'van 30 dagen');
  });

  it('Saldo-2: Verlofsaldo opvragen', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request('http://localhost:8000/verlofsaldo').then(function (response) {
      expect(response.status).to.eq(200);
      expect(response.body.year).to.eq(2026);
      expect(response.body.remaining_days).to.be.a('number');
      expect(response.body.remaining_days).to.be.at.most(30);
    });
  });

  it('Saldo-3: Nieuwe aanvraag telt mee bij in behandeling', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.contains('p', 'In behandeling').parent().find('.text-3xl').invoke('text').as('voor');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-07');
    cy.get('input[type="date"]').eq(1).type('2026-12-09');
    cy.get('textarea').type('Saldo-3');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.visit('http://localhost:8000/dashboard');

    cy.get('@voor').then(function (voor) {
      cy.contains('p', 'In behandeling').parent().find('.text-3xl').invoke('text').then(function (na) {
        expect(parseFloat(na.replace(',', '.'))).to.eq(parseFloat(voor.replace(',', '.')) + 3);
      });
    });
  });

  it('Saldo-4: Saldo daalt na goedkeuring', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request('http://localhost:8000/verlofsaldo').its('body.remaining_days').as('voor');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-14');
    cy.get('input[type="date"]').eq(1).type('2026-12-16');
    cy.get('textarea').type('Saldo-4');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.exec(`php artisan tinker --execute="echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Saldo-4')->latest('id')->value('id');"`)
      .its('stdout').then(function (id) {
        cy.wrap(id.trim()).as('aanvraagId');
      });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@aanvraagId').then(function (aanvraagId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/goedkeuren',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        }).its('body.status').should('eq', 'goedgekeurd');
      });
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@voor').then(function (voor) {
      cy.request('http://localhost:8000/verlofsaldo').its('body.remaining_days').should('eq', voor - 3);
    });
  });

  it('Saldo-5: Saldo blijft gelijk na afwijzing', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request('http://localhost:8000/verlofsaldo').its('body.remaining_days').as('voor');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-14');
    cy.get('input[type="date"]').eq(1).type('2026-12-16');
    cy.get('textarea').type('Saldo-5');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.exec(`php artisan tinker --execute="echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Saldo-5')->latest('id')->value('id');"`)
      .its('stdout').then(function (id) {
        cy.wrap(id.trim()).as('aanvraagId');
      });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@aanvraagId').then(function (aanvraagId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/afwijzen',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
        }).its('body.status').should('eq', 'afgewezen');
      });
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@voor').then(function (voor) {
      cy.request('http://localhost:8000/verlofsaldo').its('body.remaining_days').should('eq', voor);
    });
  });

  it('Saldo-6: Saldo opvragen voor een jaar zonder saldo', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request({
      url: 'http://localhost:8000/verlofsaldo?year=2000',
      failOnStatusCode: false,
    }).then(function (response) {
      expect(response.status).to.eq(404);
      expect(response.body.remaining_days).to.eq(null);
      expect(response.body.message).to.contain('nog geen verlofsaldo');
    });
  });

  it('Saldo-7: Saldo opvragen zonder in te loggen', function () {
    cy.request({
      url: 'http://localhost:8000/verlofsaldo',
      failOnStatusCode: false,
      followRedirect: false,
    }).then(function (response) {
      expect(response.status).to.eq(302);
      expect(response.headers.location).to.contain('/login');
    });
  });

  it('Saldo-8: Saldo van een collega opvragen', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request('http://localhost:8000/verlofsaldo').its('body.remaining_days').as('eigenSaldo');

    cy.exec(`php artisan tinker --execute="echo App\\Models\\User::where('email', 'collega@geoprofs.test')->value('id');"`)
      .its('stdout').then(function (id) {
        cy.wrap(id.trim()).as('collegaId');
      });

    cy.get('@collegaId').then(function (collegaId) {
      cy.get('@eigenSaldo').then(function (eigenSaldo) {
        cy.request('http://localhost:8000/verlofsaldo?user_id=' + collegaId).its('body.remaining_days').should('eq', eigenSaldo);
      });
    });
  });

});