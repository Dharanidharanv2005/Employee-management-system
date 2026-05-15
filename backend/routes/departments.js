const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const { protect } = require('../middleware/auth');
router.get('/', protect, async (req, res) => {
  try {
    const departments = await Department.find().sort({ createdAt: -1 });
    const deptWithCount = await Promise.all(
      departments.map(async (dept) => {
        const count = await Employee.countDocuments({ department: dept._id });
        return {
          ...dept.toObject(),
          employeeCount: count
        };
      })
    );
    res.status(200).json({ success: true, data: deptWithCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.post('/', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide department name' });
    }
    const department = await Department.create({ name, description });
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
