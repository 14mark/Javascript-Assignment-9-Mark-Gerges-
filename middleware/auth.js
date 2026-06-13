const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_super_secret_jwt_key'; // In production, use an environment variable

const auth = (req, res, next) => {
    try {
        // Expecting header format: "Authorization: Bearer <token>"
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "Authentication token missing or invalid" });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Attach the userId extracted from token to the request object
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

module.exports = { auth, JWT_SECRET };