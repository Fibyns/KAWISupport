fetch('/kawisataA/user/assets/php/session_check.php')
  .then(response => {
    if (!response.ok) throw new Error("File not found");
    return response.json(); // cukup sekali
  })
  .then(data => {
    if (!data.loggedIn) {
      window.location.href = '/kawisataA/auth.html'; // redirect ke login
    }
  })
  .catch(error => console.error("Error fetching profile data:", error
));
