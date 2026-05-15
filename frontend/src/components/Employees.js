import React, { useState, useEffect } from 'react';
import { employeesAPI, departmentsAPI } from '../api';
const presetDepartments = [
  'Fullstack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Sales Marketing'
];
function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    salary: ''
  });
  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);
  const fetchEmployees = async (search = '') => {
    setLoading(true);
    try {
      const response = await employeesAPI.getAll(search);
      setEmployees(response.data.data);
    } catch (err) {
      setMessage({ text: 'Error fetching employees', type: 'error' });
    } finally {
      setLoading(false);
    }
  };
  const fetchDepartments = async () => {
    try {
      const response = await departmentsAPI.getAll();
      setDepartments(response.data.data);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    fetchEmployees(e.target.value);
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.salary) {
      setMessage({ text: 'Please fill all fields', type: 'error' });
      return;
    }
    const payload = {
      ...formData,
      department: formData.department || null,
      salary: Number(formData.salary)
    };
    try {
      if (editingId) {
        await employeesAPI.update(editingId, payload);
        setMessage({ text: 'Employee updated successfully', type: 'success' });
      } else {
        await employeesAPI.create(payload);
        setMessage({ text: 'Employee added successfully', type: 'success' });
      }
      setShowModal(false);
      setFormData({ name: '', email: '', department: '', salary: '' });
      setEditingId(null);
      fetchEmployees(searchTerm);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Error saving employee', type: 'error' });
    }
  };
  const handleEdit = (employee) => {
    setEditingId(employee._id);
    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department?._id || employee.department,
      salary: employee.salary
    });
    setShowModal(true);
  };
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeesAPI.delete(id);
        setMessage({ text: 'Employee deleted successfully', type: 'success' });
        fetchEmployees(searchTerm);
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      } catch (err) {
        setMessage({ text: 'Error deleting employee', type: 'error' });
      }
    }
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({ name: '', email: '', department: '', salary: '' });
  };
  const existingDepartmentNames = new Set(departments.map((dept) => dept.name.toLowerCase()));
  return (
    <div className="employees-section">
      {message.text && (
        <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
          {message.text}
        </div>
      )}
      <div className="employees-header">
        <h2>Employees</h2>
        <div>
          <input
            type="text"
            className="search-box"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={handleSearch}
          />
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            style={{ marginLeft: '10px', width: 'auto' }}
          >
            + Add Employee
          </button>
        </div>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : employees.length === 0 ? (
        <p>No employees found</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.department?.name || 'No Department'}</td>
                <td>${emp.salary}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-small btn-edit" onClick={() => handleEdit(emp)}>
                      Edit
                    </button>
                    <button className="btn-small btn-delete" onClick={() => handleDelete(emp._id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {/* Modal */}
      <div className={`modal ${showModal ? 'active' : ''}`} onClick={handleCloseModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{editingId ? 'Edit Employee' : 'Add Employee'}</h3>
            <button className="close-btn" onClick={handleCloseModal}>×</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Department (optional)</label>
              <select name="department" value={formData.department} onChange={handleChange}>
                <option value="">No department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
                {presetDepartments
                  .filter((departmentName) => !existingDepartmentNames.has(departmentName.toLowerCase()))
                  .map((departmentName) => (
                    <option key={departmentName} value={departmentName}>
                      {departmentName}
                    </option>
                  ))}
              </select>
            </div>
            <div className="form-group">
              <label>Salary</label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                min="0"
                required
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default Employees;
