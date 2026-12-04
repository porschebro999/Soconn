/* Runs in <head> before first paint: the saved mode, else the visitor's system setting. */
export const MODE_KEY = "soconn-mode";
export const MODE_SCRIPT = `(function(){try{var m=localStorage.getItem("${MODE_KEY}");if(m!=="light"&&m!=="dark")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.mode=m;}catch(e){document.documentElement.dataset.mode="light";}})();`;
