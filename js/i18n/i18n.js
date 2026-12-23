/* =========================================================
   Language support
   File: js/i18n/i18n.js

   English is the default and is written directly in the HTML.
   Chinese is stored in js/i18n/<page>.zh.js and is only loaded
   when window.portfolioLang is "zh" (set in projects-data.js).

   There is no language button yet. To see the Chinese version,
   open the page with ?lang=zh. To add a button later:
       localStorage.setItem("portfolio-lang", "zh" or "en");
       location.reload();
========================================================= */
(function () {
    var isChinese = window.portfolioLang === "zh";
    var script = document.currentScript;

    // Loaded in place, so the text is ready before the page scripts run.
    if (isChinese && script && script.dataset.page) {
        var file = script.src.replace(/i18n\.js.*$/, script.dataset.page + ".zh.js");
        document.write('<script src="' + file + '"><\/script>');
    }

    window.portfolioText = function (key, english) {
        var dictionary = window.PORTFOLIO_ZH;
        return (isChinese && dictionary && dictionary[key]) || english;
    };

    window.portfolioApplyLanguage = function () {
        var dictionary = window.PORTFOLIO_ZH;
        if (!isChinese || !dictionary) return;

        document.documentElement.lang = "zh-Hans";

        document.querySelectorAll("[data-i18n]").forEach(function (element) {
            var text = dictionary[element.dataset.i18n];
            if (text !== undefined) element.innerHTML = text;
        });

        document.querySelectorAll("[data-i18n-attr]").forEach(function (element) {
            var pair = element.dataset.i18nAttr.split(":");
            var text = dictionary[pair[1]];
            if (text !== undefined) element.setAttribute(pair[0], text);
        });
    };
})();
