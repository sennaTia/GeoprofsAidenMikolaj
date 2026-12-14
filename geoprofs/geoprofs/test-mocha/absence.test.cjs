const assert = require("node:assert/strict");

let validateAbsence;

before(async function () {
    ({ validateAbsence } = await import('../resources/js/utils/absence-validation.mjs'));
});

describe("Onverwachte afwezigheid", function () {

    it("TC01: accepteert een ingevulde datum", function () {
        const result = validateAbsence("2027-01-20", "");

        assert.equal(result, "Geldig");
    });

    it("TC02: weigert een lege datum", function () {
        const result = validateAbsence("", "");

        assert.equal(result, "Datum is verplicht");
    });

    it("TC03: accepteert maximaal 255 tekens", function () {
        const result = validateAbsence(
            "2027-01-20",
            "A".repeat(255)
        );

        assert.equal(result, "Geldig");
    });

    it("TC04: weigert meer dan 255 tekens", function () {
        const result = validateAbsence(
            "2027-01-20",
            "A".repeat(256)
        );

        assert.equal(
            result,
            "Opmerking mag maximaal 255 tekens bevatten"
        );
    });

    it("TC05: accepteert een lege opmerking", function () {
        const result = validateAbsence("2027-01-20", "");

        assert.equal(result, "Geldig");
    });

});