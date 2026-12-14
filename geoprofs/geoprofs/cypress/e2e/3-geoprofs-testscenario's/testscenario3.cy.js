describe('Test scenario: Verlof goedkeuren en afwijzen', function () {

  it('Goedkeuren-1: Manager ziet alleen aanvragen van de eigen afdeling', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-1 afdeling 1');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test2.0@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-1 afdeling 2');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/team-aanvragen');

    cy.contains('tr', 'Vakantie: Goedkeuren-1 afdeling 1').should('be.visible');
    cy.contains('tr', 'Vakantie: Goedkeuren-1 afdeling 1').should('contain', 'Test Werknemer');
    cy.contains('tr', 'Vakantie: Goedkeuren-1 afdeling 1').should('contain', 'In behandeling');
    cy.contains('Vakantie: Goedkeuren-1 afdeling 2').should('not.exist');
    cy.contains('Test Werknemer 2.0').should('not.exist');
  });

  it('Goedkeuren-2: Manager keurt een aanvraag goed', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-2');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-2')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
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

      cy.task('tinker', "echo App\\Models\\LeaveRequest::where('id', " + aanvraagId + ")->value('status');").should('contain', 'goedgekeurd');
    });
  });

  it('Goedkeuren-3: Manager wijst een aanvraag af', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-3');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-3')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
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

      cy.task('tinker', "echo App\\Models\\LeaveRequest::where('id', " + aanvraagId + ")->value('status');").should('contain', 'afgewezen');
    });
  });

  it('Goedkeuren-4: Werknemer keurt zijn eigen aanvraag goed', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-4');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-4')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('@aanvraagId').then(function (aanvraagId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/goedkeuren',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
          failOnStatusCode: false,
        }).its('status').should('eq', 403);
      });
    });

    cy.visit('http://localhost:8000/mijn-aanvragen');

    cy.contains('tr', 'Vakantie: Goedkeuren-4').should('contain', 'In behandeling');
  });

  it('Goedkeuren-5: Werknemer opent het teamoverzicht', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.request({
      url: 'http://localhost:8000/team-aanvragen',
      failOnStatusCode: false,
    }).its('status').should('eq', 403);
  });

  it('Goedkeuren-6: Aanvraag twee keer goedkeuren', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-6');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-6')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager@geoprofs.test');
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

        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/goedkeuren',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
          failOnStatusCode: false,
        }).its('status').should('eq', 422);
      });
    });
  });

  it('Goedkeuren-7: Manager van een andere afdeling keurt goed', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-7');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-7')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager2@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@aanvraagId').then(function (aanvraagId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/goedkeuren',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
          failOnStatusCode: false,
        }).its('status').should('eq', 403);
      });

      cy.task('tinker', "echo App\\Models\\LeaveRequest::where('id', " + aanvraagId + ")->value('status');").should('contain', 'in_behandeling');
    });
  });

  it('Goedkeuren-8: Manager van een andere afdeling wijst af', function () {
    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('werknemer');
    cy.get('#email').clear().type('test@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.visit('http://localhost:8000/verlof-aanvragen');
    cy.get('input[type="date"]').eq(0).type('2026-12-21');
    cy.get('input[type="date"]').eq(1).type('2026-12-23');
    cy.get('textarea').type('Goedkeuren-8');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/mijn-aanvragen');

    cy.task('tinker', "echo App\\Models\\LeaveRequest::where('reason', 'Vakantie: Goedkeuren-8')->latest('id')->value('id');").then(function (id) {
      cy.wrap(id).as('aanvraagId');
    });

    cy.get('[data-sidebar="footer"] [data-sidebar="menu-button"]').click();
    cy.contains('Log out').click();

    cy.visit('http://localhost:8000/login.html');
    cy.get('#rol').select('manager');
    cy.get('#email').clear().type('manager2@geoprofs.test');
    cy.get('#wachtwoord').type('Welkom123!');
    cy.get('button[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:8000/dashboard');

    cy.get('@aanvraagId').then(function (aanvraagId) {
      cy.getCookie('XSRF-TOKEN').then(function (cookie) {
        cy.request({
          method: 'POST',
          url: 'http://localhost:8000/verlofaanvragen/' + aanvraagId + '/afwijzen',
          headers: { 'X-XSRF-TOKEN': decodeURIComponent(cookie.value) },
          failOnStatusCode: false,
        }).its('status').should('eq', 403);
      });

      cy.task('tinker', "echo App\\Models\\LeaveRequest::where('id', " + aanvraagId + ")->value('status');").should('contain', 'in_behandeling');
    });
  });

});