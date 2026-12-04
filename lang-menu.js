// Language chooser in the unified nav: persists the choice in a cookie
// (read server-side by features that localize, e.g. /oracle/) and reloads.
const navLang = document.querySelector('.nav-lang');
if (navLang) {
    const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
    if (match && [...navLang.options].some((o) => o.value === match[1])) {
        navLang.value = match[1];
    }
    navLang.addEventListener('change', () => {
        document.cookie = 'lang=' + navLang.value + ';path=/;max-age=31536000;SameSite=Lax';
        location.reload();
    });
}
