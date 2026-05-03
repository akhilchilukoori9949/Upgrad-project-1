const storageService = (() => {

  let employees = initialEmployees.map(function(e) { return Object.assign({}, e); });

  function getAll() {
    return employees.map(function(e) { return Object.assign({}, e); });
  }

  function getById(id) {
    var found = employees.find(function(e) { return e.id === id; });
    return found ? Object.assign({}, found) : undefined;
  }

  function add(employee) {
    var newEmployee = Object.assign({}, employee, { id: nextId() });
    employees.push(newEmployee);
    return Object.assign({}, newEmployee);
  }

  function update(id, data) {
    var index = employees.findIndex(function(e) { return e.id === id; });
    if (index === -1) return null;
    employees[index] = Object.assign({}, employees[index], data, { id: id });
    return Object.assign({}, employees[index]);
  }

  function remove(id) {
    var index = employees.findIndex(function(e) { return e.id === id; });
    if (index === -1) return false;
    employees.splice(index, 1);
    return true;
  }

  function nextId() {
    if (employees.length === 0) return 1;
    return Math.max.apply(null, employees.map(function(e) { return e.id; })) + 1;
  }

  function _reset(data) {
    employees = data.map(function(e) { return Object.assign({}, e); });
  }

  return { getAll, getById, add, update, remove, nextId, _reset };

})();
