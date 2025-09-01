  const urls = [
    '/kawisataA/admin/assets/php/session_check.php'
  ];

  function checkSession(i = 0) {
    if (i >= urls.length) {
      console.error('Gagal ambil session_check dari semua path');
      return;
    }

    fetch(urls[i])
      .then(res => {
        if (!res.ok) throw new Error('Gagal di ' + urls[i]);
        return res.json();
      })
      .then(data => {
        if (!data.loggedIn) {
          window.location.href = '/kawisataA/auth.html'; // redirect kalau belum login
        }
      })
      .catch(() => checkSession(i + 1));
  }

  checkSession();
    