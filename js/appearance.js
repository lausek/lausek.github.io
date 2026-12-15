// The appearance is what the visitor picked: light, dark or system. It is drawn as
// data-theme="light|dark" on <html>, which css/minimal.scss reads. A tiny inline script in
// the <head> of _layouts/default.html sets it before the first paint, so nothing flashes.
// This script is loaded with defer, keeps the theme current and wires up the switch.
// Without JavaScript there is no data-theme and the CSS follows the system scheme.
(function () {
    var KEY = "appearance";
    var APPEARANCES = ["light", "dark", "system"];
    // The panel color of each theme, for the browser chrome.
    var CHROME = { light: "#131313", dark: "#050505" };
    var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

    function read() {
        var stored = null;
        try {
            stored = localStorage.getItem(KEY);
        } catch (e) {
            console.warn("Could not read the saved appearance, following the system", e);
        }
        return APPEARANCES.indexOf(stored) >= 0 ? stored : "system";
    }

    function write(appearance) {
        try {
            if (appearance === "system") {
                localStorage.removeItem(KEY);
            } else {
                localStorage.setItem(KEY, appearance);
            }
        } catch (e) {
            console.warn("Could not save the appearance", e);
        }
    }

    function resolve(appearance) {
        if (appearance === "system") {
            return systemDark.matches ? "dark" : "light";
        }
        return appearance;
    }

    function apply() {
        var appearance = read();
        var theme = resolve(appearance);
        document.documentElement.dataset.theme = theme;

        var metas = document.querySelectorAll('meta[name="theme-color"]');
        for (var i = 0; i < metas.length; i++) {
            metas[i].content = CHROME[theme];
        }

        var buttons = document.querySelectorAll("#appearance [data-appearance]");
        for (var j = 0; j < buttons.length; j++) {
            var pressed = buttons[j].dataset.appearance === appearance;
            buttons[j].setAttribute("aria-pressed", pressed ? "true" : "false");
        }
    }

    apply();
    systemDark.addEventListener("change", apply);
    // Another tab may change the appearance.
    window.addEventListener("storage", function (event) {
        if (event.key === KEY || event.key === null) apply();
    });

    document.addEventListener("DOMContentLoaded", function () {
        var group = document.getElementById("appearance");
        if (!group) return;

        group.hidden = false;
        group.addEventListener("click", function (event) {
            var button = event.target.closest("[data-appearance]");
            if (!button) return;
            write(button.dataset.appearance);
            apply();
        });
        apply();
    });
})();
