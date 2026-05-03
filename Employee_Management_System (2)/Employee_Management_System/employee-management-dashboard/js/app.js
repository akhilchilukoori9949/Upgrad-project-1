$(document).ready(function() {

  var currentSearch = '';
  var currentDept = 'All';
  var currentStatus = 'All';
  var currentSortField = 'name';
  var currentSortDir = 'asc';
  var editingEmployeeId = null;

  function init() {
    if (authService.isLoggedIn()) {
      showApp('dashboard');
    } else {
      showView('login');
    }
  }

  function showView(view) {
    $('#view-login, #view-signup, #view-app').hide();
    $('#main-navbar').css('display', 'none');
    if (view === 'login') {
      $('#view-login').show();
    } else if (view === 'signup') {
      $('#view-signup').show();
    }
  }

  function showApp(section) {
    $('#view-login, #view-signup').hide();
    $('#view-app').show();
    $('#main-navbar').css('display', '');
    $('#nav-username').text(authService.getCurrentUser() || 'Admin');
    showSection(section);
  }

  function showSection(section) {
    $('#section-dashboard, #section-employees').hide();
    $('#nav-dashboard, #nav-employees').removeClass('active');
    if (section === 'dashboard') {
      $('#section-dashboard').show();
      $('#nav-dashboard').addClass('active');
      refreshDashboard();
    } else if (section === 'employees') {
      $('#section-employees').show();
      $('#nav-employees').addClass('active');
      refreshEmployeeTable();
    }
  }

  function refreshDashboard() {
    uiService.renderDashboardCards(dashboardService.getSummary());
    uiService.renderDepartmentBreakdown(dashboardService.getDepartmentBreakdown());
    uiService.renderRecentEmployees(dashboardService.getRecentEmployees(5));
  }

  function refreshEmployeeTable() {
    var results = employeeService.applyFilters(currentSearch, currentDept, currentStatus);
    results = employeeService.sortBy(results, currentSortField, currentSortDir);
    uiService.renderEmployeeTable(results, employeeService.getAll().length);
    updateSortIndicators();
  }

  function updateSortIndicators() {
    $('th.sortable .sort-icon').text('↕');
    $('th[data-sort="' + currentSortField + '"] .sort-icon').text(currentSortDir === 'asc' ? '↑' : '↓');
  }

  function openEmployeeModal(emp) {
    uiService.clearForm();
    if (emp) {
      editingEmployeeId = emp.id;
      uiService.populateForm(emp);
      $('#emp-modal-title').text('Edit Employee');
      $('#emp-submit-btn').text('Update Employee');
    } else {
      editingEmployeeId = null;
      $('#emp-modal-title').text('Add Employee');
      $('#emp-submit-btn').text('Save Employee');
    }
    bootstrap.Modal.getOrCreateInstance(document.getElementById('employeeModal')).show();
  }

  $('#login-form').on('submit', function(e) {
    e.preventDefault();
    uiService.clearAuthErrors('login');
    $('#login-error-msg').hide();

    var username = $('#login-username').val().trim();
    var password = $('#login-password').val();
    var errors = validationService.validateAuthForm({ username: username, password: password, isSignup: false });

    if (Object.keys(errors).length > 0) {
      uiService.showAuthErrors('login', errors);
      return;
    }

    var result = authService.login(username, password);
    if (!result.success) {
      $('#login-error-msg').text(result.error).show();
      return;
    }

    uiService.showToast('Welcome back, ' + authService.getCurrentUser() + '!', 'success');
    showApp('dashboard');
  });

  $('#signup-form').on('submit', function(e) {
    e.preventDefault();
    uiService.clearAuthErrors('signup');

    var username = $('#signup-username').val().trim();
    var password = $('#signup-password').val();
    var confirmPassword = $('#signup-confirmPassword').val();
    var errors = validationService.validateAuthForm({ username: username, password: password, confirmPassword: confirmPassword, isSignup: true });

    if (Object.keys(errors).length > 0) {
      uiService.showAuthErrors('signup', errors);
      return;
    }

    var result = authService.signup(username, password);
    if (!result.success) {
      uiService.showAuthErrors('signup', { username: result.error });
      return;
    }

    uiService.showToast('Account created! Please log in.', 'success');
    setTimeout(function() {
      showView('login');
      $('#signup-form')[0].reset();
    }, 1500);
  });

  $('#go-to-signup').on('click', function(e) {
    e.preventDefault();
    uiService.clearAuthErrors('login');
    $('#login-form')[0].reset();
    $('#login-error-msg').hide();
    showView('signup');
  });

  $('#go-to-login').on('click', function(e) {
    e.preventDefault();
    uiService.clearAuthErrors('signup');
    $('#signup-form')[0].reset();
    showView('login');
  });

  $('#logout-btn').on('click', function() {
    authService.logout();
    showView('login');
    $('#login-form')[0].reset();
    $('#login-error-msg').hide();
    uiService.showToast('You have been logged out.', 'success');
  });

  $('#nav-dashboard').on('click', function(e) {
    e.preventDefault();
    if (!authService.isLoggedIn()) { showView('login'); return; }
    showSection('dashboard');
  });

  $('#nav-employees').on('click', function(e) {
    e.preventDefault();
    if (!authService.isLoggedIn()) { showView('login'); return; }
    showSection('employees');
  });

  $(document).on('click', '.open-add-modal-btn', function() {
    if (!authService.isLoggedIn()) { showView('login'); return; }
    if ($('#section-employees').is(':hidden')) {
      showSection('employees');
    }
    openEmployeeModal(null);
  });

  $('#search-input').on('input', function() {
    currentSearch = $(this).val();
    refreshEmployeeTable();
  });

  $('#dept-filter').on('change', function() {
    currentDept = $(this).val();
    refreshEmployeeTable();
  });

  $(document).on('click', '.status-filter-btn', function() {
    $('.status-filter-btn').removeClass('active');
    $(this).addClass('active');
    currentStatus = $(this).data('status');
    refreshEmployeeTable();
  });

  $(document).on('click', 'th.sortable', function() {
    var field = $(this).data('sort');
    if (currentSortField === field) {
      currentSortDir = currentSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      currentSortField = field;
      currentSortDir = 'asc';
    }
    refreshEmployeeTable();
  });

  $(document).on('click', '.btn-view', function() {
    var emp = employeeService.getById(parseInt($(this).data('id')));
    if (emp) uiService.showModal('view', emp);
  });

  $(document).on('click', '.btn-edit', function() {
    var emp = employeeService.getById(parseInt($(this).data('id')));
    if (emp) openEmployeeModal(emp);
  });

  $(document).on('click', '.btn-delete', function() {
    var emp = employeeService.getById(parseInt($(this).data('id')));
    if (!emp) return;
    $('#delete-emp-name').text(emp.firstName + ' ' + emp.lastName);
    $('#confirm-delete-btn').data('id', emp.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).show();
  });

  $('#confirm-delete-btn').on('click', function() {
    var id = parseInt($(this).data('id'));
    var emp = employeeService.getById(id);
    var name = emp ? emp.firstName + ' ' + emp.lastName : 'Employee';
    employeeService.remove(id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).hide();
    uiService.showToast(name + ' has been deleted.', 'success');
    refreshEmployeeTable();
    refreshDashboard();
  });

  $('#employee-form').on('submit', function(e) {
    e.preventDefault();
    uiService.clearFormErrors();

    var formData = {
      firstName:   $('#emp-firstName').val().trim(),
      lastName:    $('#emp-lastName').val().trim(),
      email:       $('#emp-email').val().trim(),
      phone:       $('#emp-phone').val().trim(),
      department:  $('#emp-department').val(),
      designation: $('#emp-designation').val().trim(),
      salary:      $('#emp-salary').val(),
      joinDate:    $('#emp-joinDate').val(),
      status:      $('#emp-status').val()
    };

    var errors = validationService.validateEmployeeForm(formData, editingEmployeeId);
    if (Object.keys(errors).length > 0) {
      uiService.showFormErrors(errors);
      return;
    }

    var payload = Object.assign({}, formData, { salary: Number(formData.salary) });

    if (editingEmployeeId) {
      employeeService.update(editingEmployeeId, payload);
      uiService.showToast(formData.firstName + ' ' + formData.lastName + ' updated successfully.', 'success');
    } else {
      employeeService.add(payload);
      uiService.showToast(formData.firstName + ' ' + formData.lastName + ' added successfully.', 'success');
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('employeeModal')).hide();
    uiService.clearForm();
    editingEmployeeId = null;
    refreshEmployeeTable();
    refreshDashboard();
  });

  document.getElementById('employeeModal').addEventListener('hidden.bs.modal', function() {
    uiService.clearForm();
    editingEmployeeId = null;
  });

  $('#login-username, #login-password').on('input', function() {
    $('#login-error-msg').hide();
  });

  init();

});
