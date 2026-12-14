(function () {
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    window.TESTISHLAB_API_URL = "http://localhost:4000";
    return;
  }
  window.TESTISHLAB_API_URL = "https://testishlab-api.onrender.com";
})();
