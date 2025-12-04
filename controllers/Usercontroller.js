const User = require('../models/User')
const Admin = require('../models/Admin')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_123'

exports.listUsers = async (req, res) => {
  try {
    const users = await User.find({}, { _id: 1, userID: 1, userName: 1, email: 1 }).sort({ userName: 1 }).lean()
    res.status(200).json({ users })
  } catch (error) {
    console.error('List Users Error:', error)
    res.status(500).json({ message: 'Server error fetching users.' })
  }
}

exports.login = async (req, res) => {
  try {
    const { adminName, password } = req.body

    if (!adminName || !password) {
      return res.status(400).json({ message: 'Admin name and password are required.' })
    }

    const admin = await Admin.findOne({ adminName })
    if (!admin) {
      return res.status(400).json({ message: 'Invalid credentials.' })
    }

    const isMatch = await bcrypt.compare(password, admin.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' })
    }

    const token = jwt.sign({ id: admin._id, adminID: admin.adminID }, JWT_SECRET, { expiresIn: '1h' })

    res.status(200).json({ 
      message: 'Admin login successful',
      token,
      admin: { id: admin._id, adminID: admin.adminID, adminName: admin.adminName } 
    })
  } catch (error) {
    console.error('Admin Login Error:', error)
    res.status(500).json({ message: 'Server error during admin login.' })
  }
}

exports.deleteuseraccount = async (req, res) => {
  try {
    const { id } = req.params
    const { adminID } = req.body

    if (!id) {
      return res.status(400).json({ message: 'User ID is required.', field: 'userID' })
    }

    if (!adminID) {
      return res.status(400).json({ message: 'Admin ID is required.', field: 'adminID' })
    }

    const admin = await Admin.findOne({ adminID: adminID })
    if (!admin) {
      return res.status(403).json({ message: 'Invalid admin credentials. Access denied.', field: 'adminID' })
    }

    const deleted = await User.findOneAndDelete({ userID: id })
    if (!deleted) {
      return res.status(404).json({ message: 'User not found.', field: 'userID' })
    }

    res.status(200).json({ message: 'User deleted successfully.' })
  } catch (error) {
    console.error('Delete User Error:', error)
    res.status(500).json({ message: 'Server error deleting user.' })
  }
}
