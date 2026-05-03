const employeeService = (() => {

  function getAll() {
    return storageService.getAll();
  }

  function getById(id) {
    return storageService.getById(id);
  }

  function add(data) {
    return storageService.add(data);
  }

  function update(id, data) {
    return storageService.update(id, data);
  }

  function remove(id) {
    return storageService.remove(id);
  }

  function emailExists(email, excludeId) {
    excludeId = excludeId || null;
    return storageService.getAll().some(function(e) {
      return e.email.toLowerCase() === email.toLowerCase() && e.id !== excludeId;
    });
  }

  function search(query) {
    if (!query || query.trim() === '') return storageService.getAll();
    var q = query.trim().toLowerCase();
    return storageService.getAll().filter(function(e) {
      var fullName = (e.firstName + ' ' + e.lastName).toLowerCase();
      return fullName.includes(q) || e.email.toLowerCase().includes(q);
    });
  }

  function filterByDepartment(dept) {
    if (!dept || dept === 'All') return storageService.getAll();
    return storageService.getAll().filter(function(e) { return e.department === dept; });
  }

  function filterByStatus(status) {
    if (!status || status === 'All') return storageService.getAll();
    return storageService.getAll().filter(function(e) { return e.status === status; });
  }

  function applyFilters(searchQuery, dept, status) {
    var results = storageService.getAll();

    if (searchQuery && searchQuery.trim() !== '') {
      var q = searchQuery.trim().toLowerCase();
      results = results.filter(function(e) {
        var fullName = (e.firstName + ' ' + e.lastName).toLowerCase();
        return fullName.includes(q) || e.email.toLowerCase().includes(q);
      });
    }

    if (dept && dept !== 'All') {
      results = results.filter(function(e) { return e.department === dept; });
    }

    if (status && status !== 'All') {
      results = results.filter(function(e) { return e.status === status; });
    }

    return results;
  }

  function sortBy(employees, field, direction) {
    var sorted = employees.slice();
    sorted.sort(function(a, b) {
      if (field === 'name') {
        var va = a.lastName.toLowerCase();
        var vb = b.lastName.toLowerCase();
        if (va < vb) return direction === 'asc' ? -1 : 1;
        if (va > vb) return direction === 'asc' ? 1 : -1;
        return 0;
      }
      if (field === 'salary') {
        return direction === 'asc' ? a.salary - b.salary : b.salary - a.salary;
      }
      if (field === 'joinDate') {
        return direction === 'asc'
          ? new Date(a.joinDate) - new Date(b.joinDate)
          : new Date(b.joinDate) - new Date(a.joinDate);
      }
      return 0;
    });
    return sorted;
  }

  return { getAll, getById, add, update, remove, emailExists, search, filterByDepartment, filterByStatus, applyFilters, sortBy };

})();
