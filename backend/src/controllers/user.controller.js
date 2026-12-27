import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt, { hash } from "bcrypt"

import crypto from "crypto"
import { Meeting } from "../models/meeting.model.js";
const login = async (req, res) => {

    const { username, password } = req.body ?? {};

    if (typeof username !== "string" || !username.trim() || typeof password !== "string" || !password) {
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Username and password are required." })
    }

    try {
        const user = await User.findOne({ username: username.trim() });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid username or password." })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (isPasswordCorrect) {
            const token = crypto.randomBytes(20).toString("hex");

            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    username: user.username
                }
            })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid username or password." })
        }

    } catch {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Unable to log in right now." })
    }
}


const register = async (req, res) => {
    const { name, username, password } = req.body ?? {};

    if (
        typeof name !== "string" || !name.trim() ||
        typeof username !== "string" || !username.trim() ||
        typeof password !== "string" || !password
    ) {
        return res.status(httpStatus.BAD_REQUEST).json({
            message: "Name, username, and password are required."
        });
    }

    try {
        const normalizedUsername = username.trim();
        const existingUser = await User.findOne({ username: normalizedUsername });
        if (existingUser) {
            return res.status(httpStatus.CONFLICT).json({ message: "A user with this username already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name.trim(),
            username: normalizedUsername,
            password: hashedPassword
        });

        await newUser.save();

        return res.status(httpStatus.CREATED).json({ message: "User registered successfully." })

    } catch (error) {
        if (error?.code === 11000) {
            return res.status(httpStatus.CONFLICT).json({
                message: "A user with this username already exists."
            });
        }
        if (error?.name === "ValidationError") {
            return res.status(httpStatus.BAD_REQUEST).json({ message: error.message });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Unable to register right now."
        });
    }

}


const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token: token });
        const meetings = await Meeting.find({ user_id: user.username })
        res.json(meetings)
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        const user = await User.findOne({ token: token });

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code
        })

        await newMeeting.save();

        res.status(httpStatus.CREATED).json({ message: "Added code to history" })
    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }
}


export { login, register, getUserHistory, addToHistory }
