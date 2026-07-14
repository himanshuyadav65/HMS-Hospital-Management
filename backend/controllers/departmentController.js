import Department from '../models/Department.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all departments
// @route   GET /api/departments
// @access  Public
export const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find({});
  res.json({ success: true, data: departments });
});

// @desc    Create a new department
// @route   POST /api/departments
// @access  Private/Admin
export const createDepartment = asyncHandler(async (req, res) => {
  const { name, description, iconName } = req.body;

  const exists = await Department.findOne({ name });
  if (exists) {
    res.status(400);
    throw new Error('Department already exists');
  }

  const department = await Department.create({
    name,
    description,
    iconName,
  });

  res.status(201).json({ success: true, data: department });
});

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Private/Admin
export const updateDepartment = asyncHandler(async (req, res) => {
  const { name, description, iconName } = req.body;

  const department = await Department.findById(req.params.id);

  if (!department) {
    res.status(44);
    throw new Error('Department not found');
  }

  department.name = name || department.name;
  department.description = description || department.description;
  department.iconName = iconName || department.iconName;

  const updatedDept = await department.save();
  res.json({ success: true, data: updatedDept });
});

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
export const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);

  if (!department) {
    res.status(44);
    throw new Error('Department not found');
  }

  await Department.deleteOne({ _id: req.params.id });
  res.json({ success: true, message: 'Department removed' });
});
