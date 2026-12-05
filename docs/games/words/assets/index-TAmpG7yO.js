import "./game-B4ER041r.js";
/* empty css               */
import "./audio-DerCTl6C.js";
import "./i18n-B-axIuf9.js";
import "./lang-en-C9GpM-YW.js";
import "./lang-pt-BQAYdS_J.js";
import "./lang-es-CAJyWTgx.js";
import "./lang-fr-D4nbFiKZ.js";
import "./lang-de-BMLNrFvB.js";
import "./lang-it-BdJM3jmk.js";
import "./lang-nl-CZUnBxsY.js";
import "./lang-pl-D9wlxgUy.js";
import "./lang-tr-B5lkE6KH.js";
import "./lang-id-C-aO_nFI.js";
import "./rules-DVNSFGxc.js";
import "./feel-DB2wsfyX.js";
import "phaser";
import "./layout-OqNjH9hN.js";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
/* End of assets/index-TAmpG7yO.js */
