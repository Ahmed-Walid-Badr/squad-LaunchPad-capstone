const { loadData, saveData } = require("../utils/filestorage");

async function createUser(req, res) {
    try {
        const { full_name, email, role } = req.body;

        if (
            typeof full_name !== "string" || !full_name.trim() || typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            !["creator", "explorer"].includes(role)
        ) 
        {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid user data"
                }
            });
        }

        const db = await loadData();

        const existingUser = db.users.find(user => user.email.toLowerCase() === email.trim().toLowerCase());

        if (existingUser) {
            return res.status(409).json({
                error: {
                    status: 409,
                    message: "Email already exists"
                }
            });
        }

        const newId = db.users.length > 0 ? Math.max(...db.users.map(user => user.id)) + 1 : 1;

        const newUser = {
            id: newId,
            full_name: full_name.trim(),
            email: email.trim(),
            role
        };
        db.users.push(newUser);
        await saveData(db);

        res.status(201).json(newUser);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

async function getUserById(req, res) {
    try {
        const db = await loadData();
        const userId = Number(req.params.id);
        const user = db.users.find( user => user.id === userId);

        if (!user) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "User not found"
                }
            });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

module.exports = { createUser, getUserById};
