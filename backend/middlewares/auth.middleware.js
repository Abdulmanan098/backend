const userModel = require('../models/user.models');
const jwt = require('jsonwebtoken');

module.exports.authUser = async (req, res, next) => {

     
        const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ];

     
        if (!token) {
            return res.status(401).json({ message: "Unauthorized: No token provided" });
        }
          const isBlacklisted = await userModel.findOne({ token: token });
          if (isBlaclisted) {
            return res.status(401).json({ message: "Unauthorized: Token is blacklisted" });
            }



            try {
     

        // 3️⃣ Token verify karo
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4️⃣ User DB se nikaalo
        const user = await userModel.findById(decoded._id);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized: User not found" });
        }

        // 5️⃣ Request me user attach karo
        req.user = user;
    
        next();

    } catch (err) {
        console.error("Auth error:", err.message);
        return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }
};
