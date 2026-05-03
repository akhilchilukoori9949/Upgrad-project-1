const authService = (() => {

  var admins = [Object.assign({}, initialAdminCredentials)];
  var currentUser = null;
  var loggedIn = false;

  function signup(username, password) {
    var exists = admins.find(function(a) {
      return a.username.toLowerCase() === username.toLowerCase();
    });
    if (exists) {
      return { success: false, error: 'Username already exists. Please choose a different one.' };
    }
    admins.push({ username: username, password: password });
    return { success: true, error: null };
  }

  function login(username, password) {
    var admin = admins.find(function(a) {
      return a.username.toLowerCase() === username.toLowerCase() && a.password === password;
    });
    if (!admin) {
      return { success: false, error: 'Invalid credentials. Please check your username and password.' };
    }
    currentUser = admin.username;
    loggedIn = true;
    return { success: true, error: null };
  }

  function logout() {
    currentUser = null;
    loggedIn = false;
  }

  function isLoggedIn() {
    return loggedIn;
  }

  function getCurrentUser() {
    return currentUser;
  }

  function _reset(adminData) {
    admins = adminData.map(function(a) { return Object.assign({}, a); });
    currentUser = null;
    loggedIn = false;
  }

  return { signup, login, logout, isLoggedIn, getCurrentUser, _reset };

})();
