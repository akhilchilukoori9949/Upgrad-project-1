const dashboardService = (() => {

  function getSummary() {
    var all = employeeService.getAll();
    var departments = [];
    all.forEach(function(e) {
      if (departments.indexOf(e.department) === -1) {
        departments.push(e.department);
      }
    });
    return {
      total: all.length,
      active: all.filter(function(e) { return e.status === 'Active'; }).length,
      inactive: all.filter(function(e) { return e.status === 'Inactive'; }).length,
      departments: departments.length
    };
  }

  function getDepartmentBreakdown() {
    var all = employeeService.getAll();
    var breakdown = {};
    all.forEach(function(e) {
      breakdown[e.department] = (breakdown[e.department] || 0) + 1;
    });
    return breakdown;
  }

  function getRecentEmployees(n) {
    n = n || 5;
    return employeeService.getAll()
      .sort(function(a, b) { return b.id - a.id; })
      .slice(0, n);
  }

  return { getSummary, getDepartmentBreakdown, getRecentEmployees };

})();
