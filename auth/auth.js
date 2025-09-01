document.addEventListener("DOMContentLoaded", function () {
    const errorContainer = document.getElementById("error-container");
    const params = new URLSearchParams(window.location.search);

    if (params.has("success")) {
        errorContainer.style.display = "block";
        errorContainer.style.color = "#2d5d34";
        errorContainer.innerText = decodeURIComponent(params.get("success"));
    }

    if (params.has("error")) {
        errorContainer.style.display = "block";
        errorContainer.style.color = "#e32227";
        errorContainer.innerText = decodeURIComponent(params.get("error"));
        document.getElementById("nipp").focus();
    }

    if (params.has("success") || params.has("error")) {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});
