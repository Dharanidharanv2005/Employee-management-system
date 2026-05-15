const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Department = require('../models/Department');
const { protect } = require('../middleware/auth');

const resolveDepartment = async (departmentValue) => {
  if (!departmentValue) {
    return null;
  }

  const departmentId = String(departmentValue).trim();

  if (/^[0-9a-fA-F]{24}$/.test(departmentId)) {
    const existingDepartment = await Department.findById(departmentId);
    if (existingDepartment) {
      return existingDepartment._id;
    }
  }

  const department = await Department.findOneAndUpdate(
    { name: departmentId },
    { name: departmentId },
    { upsert: true, new: true }
  );
  return department._id;
};
router.get('/', protect, async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }
    const employees = await Employee.find(query).populate('department').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: employees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.get('/:id', protect, async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('department');
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.post('/', protect, async (req, res) => {
  try {
    const { name, email, department, salary, joiningDate } = req.body;
    if (!name || !email || !salary) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmployee) {
      return res.status(400).json({ success: false, message: 'Employee email already exists' });
    }
    const resolvedDepartment = await resolveDepartment(department);
    const employee = await Employee.create({
      name,
      email,
      department: resolvedDepartment,
      salary,
      joiningDate
    });
    const populatedEmployee = await employee.populate('department');
    res.status(201).json({ success: true, data: populatedEmployee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, email, department, salary, joiningDate, status } = req.body;

    let employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    if (email) {
      const duplicateEmail = await Employee.findOne({
        email: email.toLowerCase(),
        _id: { $ne: req.params.id }
      });

      if (duplicateEmail) {
        return res.status(400).json({ success: false, message: 'Employee email already exists' });
      }
    }

    if (department !== undefined) {
      employee.department = await resolveDepartment(department);
    }
    if (name) employee.name = name;
    if (email) employee.email = email;
    if (salary !== undefined) employee.salary = salary;
    if (joiningDate) employee.joiningDate = joiningDate;
    if (status) employee.status = status;
    employee.updatedAt = Date.now();
    await employee.save();
    const populatedEmployee = await employee.populate('department');
    res.status(200).json({ success: true, data: populatedEmployee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.delete('/:id', protect, async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.status(200).json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
module.exports = router;
