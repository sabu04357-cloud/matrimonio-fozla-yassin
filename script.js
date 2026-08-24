/* ================================================
   Fozla & Yassin — RSVP form handling
   Invio verso Google Forms o endpoint generico.
   ================================================ */

(function () {
    "use strict";

    var form = document.getElementById("rsvp-form");
    var message = document.getElementById("form-message");

    if (!form) {
        return;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        var nome = form.elements["nome"].value.trim();
        var note = form.elements["note"].value.trim();

        if (!nome) {
            showMessage("Per favore, inserisci nome e cognome.", "error");
            return;
        }

        var dati = {
            nome: nome,
            note: note
        };

        var googleFormId = form.getAttribute("data-google-form-id");
        var endpoint = form.getAttribute("data-endpoint");

        if (googleFormId) {
            inviaAGoogleForms(googleFormId, dati);
        } else if (endpoint) {
            inviaRemotamente(endpoint, dati);
        } else {
            formSuccess(dati);
        }
    });

    function inviaAGoogleForms(formId, dati) {
        var payload = {};

        Array.prototype.forEach.call(form.elements, function (el) {
            var entry = el.getAttribute("data-entry");
            if (entry && el.value) {
                payload[entry] = el.value.trim();
            }
        });

        var params = new URLSearchParams(payload);

        fetch("https://docs.google.com/forms/d/e/" + formId + "/formResponse", {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: params.toString()
        })
            .then(function () {
                formSuccess(dati);
            })
            .catch(function () {
                showMessage(
                    "Si è verificato un errore nell'invio. Riprova o contattaci direttamente.",
                    "error"
                );
            });
    }

    function inviaRemotamente(endpoint, dati) {
        var button = form.querySelector("button[type='submit']");
        var originalText = button.textContent;

        button.disabled = true;
        button.textContent = "Invio in corso...";

        fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dati)
        })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Errore di rete");
                }
                formSuccess(dati);
            })
            .catch(function () {
                button.disabled = false;
                button.textContent = originalText;
                showMessage(
                    "Si è verificato un errore nell'invio. Riprova o contattaci direttamente.",
                    "error"
                );
            });
    }

    function formSuccess(dati) {
        form.reset();
        showMessage(
            "Grazie " + dati.nome + "! La tua partecipazione è confermata. " +
            "In sha'Allah ci vediamo il 4 settembre 2026!",
            "success"
        );
        message.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function showMessage(testo, tipo) {
        message.textContent = testo;
        message.className = "form-message " + tipo;
    }
})();
