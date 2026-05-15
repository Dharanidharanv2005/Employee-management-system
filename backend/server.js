require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const Department = require('./models/Department');
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const departmentRoutes = require('./routes/departments');
const app = express();
const defaultDepartments = [
  'Fullstack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Sales Marketing'
];

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});
const PORT = process.env.PORT || 5000;

const seedDefaultDepartments = async () => {
  for (const departmentName of defaultDepartments) {
    const existingDepartment = await Department.findOne({ name: departmentName });
    if (!existingDepartment) {
      await Department.create({ name: departmentName });
    }
  }
};
const startServer = async () => {
  await connectDB();
  await seedDefaultDepartments();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
startServer();

