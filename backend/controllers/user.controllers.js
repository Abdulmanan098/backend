const userModel = require('../models/user.models');
const userService = require('../services/user.service');
const { validationResult } = require('express-validator');
const BlacklistTokenModel = require('../models/blacklistToken.model');



module.exports.registeruser = async (req, res, next) => {
  try {
    // validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // avoid logging sensitive request body in production

    const { fullname, email, password } = req.body;

    const isUserAlready = await userModel.findOne({ email });
    if (isUserAlready) {
      return res.status(409).json({ error: 'Email already in exist' });
    } 

    if (!fullname || !fullname.firstname || !fullname.lastname) {
      return res.status(400).json({ error: 'fullname.firstname and fullname.lastname are required' });
    }

    // password hash
    const hashedPassword = await userModel.hashPassword(password);

    // service ko mongoose document return karwana hoga
    const user = await userService.createUser({
      firstname: fullname.firstname,
      lastname: fullname.lastname,
      email,
      password: hashedPassword,
    });

    // ab method available hoga
    const token = user.generateAuthToken();

    res.status(201).json({ user, token });
  } catch (err) {
    console.error(err);
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports.loginuser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { email, password } = req.body;
  const user = await userModel.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const isMatch = await user.comparePassword(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = user.generateAuthToken();
  res.cookie('token', token);
  
  res.status(200).json({ user, token });
}


module.exports.getUserProfile = async (req, res, next) => {
  res.status(200).json(req.user);
}


module.exports.logoutUser = async (req, res, next) => {
  res.clearCookie('token');
  const token = req.cookies.token || req.headers.authorization.split(' ')[1];

  await BlacklistTokenModel.create({ token });

  res.status(200).json({ message: 'Logged out successfully' });
}

