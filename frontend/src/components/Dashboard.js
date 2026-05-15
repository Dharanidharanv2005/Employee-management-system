import React, { useState, useEffect } from 'react';
import { employeesAPI, departmentsAPI } from '../api';
function Dashboard() {
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalDepartments, setTotalDepartments] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchStats();
  }, []);
  const fetchStats = async () => {
    try {
      const empResponse = await employeesAPI.getAll();
      const deptResponse = await departmentsAPI.getAll();
      setTotalEmployees(empResponse.data.data.length);
      setTotalDepartments(deptResponse.data.data.length);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="stats">
          <div className="stat-card">
            <h3>Total Employees</h3>
            <div className="number">{totalEmployees}</div>
          </div>
          <div className="stat-card">
            <h3>Total Departments</h3>
            <div className="number">{totalDepartments}</div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Dashboard;
